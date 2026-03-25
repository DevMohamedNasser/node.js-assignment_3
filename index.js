// Part1: Core Modules ( 1.5 Grades)

// 1. Use a readable stream to read a file in chunks and log each chunk. (0.5 Grade)
// • Input Example: "./big.txt"
// • Output Example: log each chunk
// const fs = require('node:fs');
// const readableStream = fs.createReadStream('./big.txt', {
//     encoding: 'utf8',
// });
// readableStream.on('data', (chunk) => {
//     console.log(chunk);
// });

// 2. Use readable and writable streams to copy content from one file to another. (0.5 Grade)
// • Input Example: "./source.txt", "./dest.txt"
// • Output Example: File copied using streams
// const fs = require('node:fs');
// const readable = fs.createReadStream('./big.txt');
// const writable = fs.createWriteStream('./dest.txt');
// // way 1 => Causes backPressure as read stream speed != write stream speed
// // readable.on('data', (chunk) => {
// //     writable.write(chunk);
// // });
// // way 2 => the best
// readable.pipe(writable);
// writable.on('finish', () => {
//     console.log('File copied using streams')
// })

// 3. Create a pipeline that reads a file, compresses it, and writes it to another file. (0.5 Grade)
// • Input Example: "./data.txt", "./data.txt.gz"
// const fs = require('node:fs');
// const readStream = fs.createReadStream('./big.txt');
// const writeStream = fs.createWriteStream('./data.txt.gz');
// const zlib = require('node:zlib');
// const gzip = zlib.createGzip();
// readStream.pipe(gzip).pipe(writeStream);





// Part2: Simple CRUD Operations Using HTTP ( 5.5 Grades):
// For all the following APIs, you must use the fs module to read and write data from a JSON file (e.g., users.json).
// Do not store or manage data using arrays (0.5 Grades).

const http = require("node:http");
const fs = require("node:fs");
const readStream = fs.createReadStream("./users.json", {
  encoding: "utf8",
});
let storedData = "";
let users;
readStream.on("data", (chunk) => {
  storedData += chunk;
});
readStream.on("end", () => {
  users = JSON.parse(storedData);
  //   console.log("users are: ", users);
});

const port = 3000;
const server = http.createServer((req, res) => {
  const { method, url } = req;

  let body = "";

  // 1. Create an API that adds a new user to your users stored in a JSON file. (ensure that the email of the new user doesn’t exist before) (1 Grade)
  // o URL: POST /user
  if (method === "POST" && url === "/addUser") {
    req.on("data", (chunk) => {
      body += chunk;
    });
    req.on("end", () => {
      const newUser = JSON.parse(body);

      const isExist = users.find((user) => user.email === newUser.email);
      if (isExist) {
        res.writeHead(404, { "content-type": "application/json" });
        res.end(JSON.stringify({ message: "email already exists." }));
      } else {
        newUser.id = users.length;
        users.push(newUser);
        const writeStream = fs.createWriteStream("./users.json");
        writeStream.write(JSON.stringify(users));
        res.writeHead(200, { "content-type": "application/json" });
        res.end(JSON.stringify({ message: "User add successfully." }));
      }
    });
  }

  // 2. Create an API that updates an existing user's name, age, or email by their ID. The user ID should be retrieved from the URL (1 Grade)
  // Note: Remember to update the corresponding values in the JSON file
  // o URL: PATCH /user/id
  else if (method === "PATCH" && url.startsWith("/updateUser/")) {
    const id = url.split("/")[2];

    const isExist = users.find((user) => user.id == id);
    if (!isExist) {
      res.writeHead(404, { "content-type": "application/json" });
      res.end(JSON.stringify({ message: "User ID not found!!!😒" }));
    } else {
      req.on("data", (chunk) => {
        body += chunk;
      });
      req.on("end", () => {
        const newInfo = JSON.parse(body);
        if (newInfo.name) {
          users[id].name = newInfo.name;
        }
        if (newInfo.email) {
          users[id].email = newInfo.email;
        }
        if (newInfo.age) {
          users[id].age = newInfo.age;
        }
        const writeStream = fs.createWriteStream("./users.json");
        writeStream.write(JSON.stringify(users));
      });
      res.writeHead(202, { "content-type": "application/json" });
      res.end(JSON.stringify({ message: "Updated Successfully!" }));
    }
  }

  // 3. Create an API that deletes a User by ID. The user id should be retrieved from the URL (1 Grade)
  // Note: Remember to delete the user from the file
  // o URL: DELETE /user/id
  else if (method === "DELETE" && url.startsWith("/deleteUser/")) {
    const id = url.split("/")[2];

    const isExist = users.find((user) => user.id == id);
    if (isExist) {
      const newUsers = users.filter((user) => user.id != id);
      const writeStream = fs.createWriteStream("./users.json");
      writeStream.write(JSON.stringify(newUsers));
      users = newUsers;
      res.writeHead(202, { "content-type": "application/json" });
      res.end(JSON.stringify({ message: "User deleted successfully." }));
    } else {
      res.end("User ID not found!!!");
    }
  }

  // 4. Create an API that gets all users from the JSON file. (1 Grade)
  // o URL: GET /user
  else if (method === "GET" && url === "/getAllUsers") {
    console.log("users: ", users);
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify(users));
  }

  // 5. Create an API that gets User by ID. (1 Grade)
  // o URL: GET /user/:id
  else if (method === "GET" && url.startsWith("/getSpecificUser/")) {
    const id = url.split("/")[2];
    const exist = users.find((user) => user.id == id);

    if (exist) res.end(JSON.stringify(exist));
    else res.end(JSON.stringify({ message: "User not found!!!" }));
  } else {
    res.writeHead(404, { "content-type": "text/plain" });
    console.log("Does not exist!!!");
    res.end("Does not exist!!!");
  }
});

server.listen(port, () => {
  console.log(`Server is running on http://127.0.0.1:${port}`);
});
