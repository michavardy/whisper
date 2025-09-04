// simpleMongoClient.js
import { MongoClient, Db, Collection } from "mongodb";
import type { Document } from "mongodb"
import dotenv from "dotenv";

dotenv.config();
const uri = process.env.MONGO_URI || "mongodb://mongo:27017";



export interface AuthData {
  name: string;
  auth_id: string;
  auth_data: Record<string, any>
}

export class MongoHelper {
  private client: MongoClient;
  private db: Db | null = null;
  private collection: Collection<Document> | null = null;

  constructor() {
    this.client = new MongoClient(uri)
  }

  async connect(dbName: string, collectionName: string): Promise<void> {
    await this.client.connect();
    console.log("connected to mongoDB")
    this.db = this.client.db(dbName)
    const collections = await this.db.listCollections({ name: collectionName }).toArray();
    const collectionExists = collections.some(col => col.name === collectionName)
    if (!collectionExists) {
      await this.db.createCollection(collectionName);
      console.log(`collection created ${collectionName}`)
    }
    this.collection = this.db.collection(collectionName)
  }
  async addAuthData(authData: AuthData) {
    if (!this.collection) throw new Error("MongoDB not connected");
    await this.collection.updateOne(
      { "auth_id": authData.auth_id },
      { $set: { "name": authData.name, "auth_data": authData.auth_data } },
      { upsert: true }
    );
    console.log(`auth data added for auth_id ${authData.auth_id}`)
  }
  async getAuthDataByQuery(query: Record<string, any> = {}) {
    if (!this.collection) throw new Error("MongoDB not connected");
    return await this.collection.find(query).toArray();
  }
  async deleteDataByQuery(query: Record<string, any> = {}) {
    if (!this.collection) throw new Error("MongoDB not connected");
    return await this.collection.deleteMany(query)
  }
  async updateDeviceStatusAndAuthID(
    child_name: string,
    parent_email: string,
    status: string,
    auth_id: string
  ) {
    if (!this.collection) throw new Error("MongoDB not connected");

    const result = await this.collection.updateOne(
      { child_name, parent_email }, // query
      { $set: { status, auth_id } } // fields to update
    );

    console.log(
      `Updated ${result.modifiedCount} device(s) for child_name=${child_name} and parent_email=${parent_email}`
    );

    return result;
  }

  async cleanAuthDocs(dbName:string): Promise<void>{
      console.log("cleaning auth docs ...")
      const db = this.client.db(dbName)
      let totalDropped = 0
      const collections = await db.listCollections().toArray()

      for (const col of collections){
        const colName = col.name
        const collection = db.collection(colName)
        const count = await collection.countDocuments({})
        if (count <= 1){
          await db.dropCollection(colName);
          totalDropped += 1;
        }
      }
      console.log(`dropped: ${totalDropped} collections`)
  }

  async close() {
    await this.client.close();
    console.log("MongoDB connection closed")
  }

}

//async function test() {
//  const mongo = new MongoHelper()
//  await mongo.connect();
//  //await mongo.addAuthData({ "name": "alice", "auth_id": "1", "auth_data": { "test": "test" } })
//  let data = await mongo.getAuthDataByQuery({ "auth_id": "1" })
//  console.log(`data: ${JSON.stringify(data)}`)
//  await mongo.deleteDataByQuery()
//  data = await mongo.getAuthDataByQuery({})
//  console.log(`data: ${JSON.stringify(data)}`)
//  await mongo.close();
//}
//
//test()