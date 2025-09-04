import {MongoHelper, AuthData} from "../src/mongoClient"
import assert from "assert";

async function testMongo(){
    const mongo = new MongoHelper();
    await mongo.connect("auth_data","1");

    //test inserting data
    const authData: AuthData = {name:"Alice", auth_id:"10", auth_data: {"test":"test1"}}
    await mongo.addAuthData(authData)

    //  test reading data
    let data = await mongo.getAuthDataByQuery({auth_id:"10"});
    console.log(`mongo data: ${JSON.stringify(data)}`)
    assert(data.length === 1, "should only be 1 document")
    assert(data[0].name === "Alice", "Name should be Alice");

    // test delete data
    await mongo.deleteDataByQuery({auth_id:"10"})
    data = await mongo.getAuthDataByQuery({auth_id:"10"});
    console.log(`mongo data: ${data}`)
    assert(data.length === 0, "Document should be deleted");
    console.log("All tests passed ✅");

    await mongo.close();

}

testMongo()
  .catch(console.error)
