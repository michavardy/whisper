import { proto } from '@whiskeysockets/baileys/WAProto/index.js'
import { initAuthCreds } from '@whiskeysockets/baileys/lib/Utils/auth-utils.js'
import type { AuthenticationCreds, AuthenticationState, SignalDataTypeMap } from '@whiskeysockets/baileys/lib/Types'
import { MongoHelper} from './mongoClient.ts'
import type {AuthData} from './mongoClient.ts'
import { BufferJSON } from '@whiskeysockets/baileys/lib/Utils/generics.js'

const dbName = "whatsApp"


export const useMongoAuthState = async (auth_name: string, auth_id: string) => {
    const collectionName = auth_id
    const mongo = new MongoHelper()
    await mongo.connect(dbName, collectionName)

    // Initialize creds from Mongo or create new
    let creds: AuthenticationCreds
    const credsDocs = await mongo.getAuthDataByQuery({ auth_id: auth_id })
    if (credsDocs.length > 0) {
        // Deserialize buffers properly
        creds = JSON.parse(JSON.stringify(credsDocs[0].auth_data), BufferJSON.reviver)
    } else {
        creds = initAuthCreds()
        // Serialize buffers before storing
        await mongo.addAuthData({
            name: auth_name,
            auth_id: auth_id,
            auth_data: JSON.parse(JSON.stringify(creds, BufferJSON.replacer))
        })
    }

    const writeData = async (data: any, key: string) => {
        const serialized = JSON.parse(JSON.stringify(data, BufferJSON.replacer))
        await mongo.addAuthData({ name: key, auth_id: key, auth_data: serialized })
    }

    const readData = async (key: string) => {
        const docs = await mongo.getAuthDataByQuery({ auth_id: key })
        if (!docs.length) return null
        return JSON.parse(JSON.stringify(docs[0].auth_data), BufferJSON.reviver)
    }

    const removeData = async (key: string) => {
        await mongo.deleteDataByQuery({ auth_id: key })
    }

    return {
        state: {
            creds,
            keys: {
                get: async <T extends keyof SignalDataTypeMap>(
                    type: T,
                    ids: readonly string[]
                ): Promise<{ [id: string]: SignalDataTypeMap[T] }> => {
                    const data = {} as { [id: string]: SignalDataTypeMap[T] }
                    await Promise.all(
                        ids.map(async id => {
                            let value = await readData(`${type}-${id}`)
                            if (!value) return // avoid returning undefined for session objects
                            if (type === 'app-state-sync-key') {
                                value = proto.Message.AppStateSyncKeyData.fromObject(value)
                            }
                            data[id] = value
                        })
                    )
                    return data
                },
                set: async (data: any) => {
                    const tasks: Promise<void>[] = []
                    for (const category in data) {
                        for (const id in data[category] as any) {
                            const value = data[category as keyof SignalDataTypeMap]![id]
                            const keyName = `${category}-${id}`
                            tasks.push(value ? writeData(value, keyName) : removeData(keyName))
                        }
                    }
                    await Promise.all(tasks)
                }
            }
        },
        saveCreds: async () => {
            await writeData(creds, auth_id)
            console.log("✅ Creds saved to MongoDB")
        }
    }
}
