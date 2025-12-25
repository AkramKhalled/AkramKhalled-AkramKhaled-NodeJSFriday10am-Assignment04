const express = require("express");
const fs = require("fs");

const port = 3000;

const app = express();
app.use(express.json());

app.get("/users", (req, res) => {
  const users = fs.createReadStream("users.json", "utf-8");
  res.status(200).setHeader("Content-Type", "application/json");
  users.pipe(res);
});

app.post("/users", (req, res) => {
  fs.readFile("users.json", "utf-8", (err, data) => {
    if (err) {
      res.status(500).json({ error: "Failed to read users!" });
      return;
    }
    let newUser = req.body;
    let users = JSON.parse(data);
    let exists = users.find((user) => user.email === newUser.email);
    if (exists) {
      res.status(400).json({ error: "User already exists" });
      return;
    } else {
      users.push(newUser);
      fs.writeFile("users.json", JSON.stringify(users, null, 2), (err) => {
        if (err) {
          res.status(500).json({ error: "Failed to write users!" });
          return;
        }
        res.status(201).json({ message: "User created successfully" });
      });
    }
  });
});

// app.patch("/users/:id", (req,res) => {
//     fs.readFile("users.json", "utf-8", (err, data) => {
//         if (err){
//             res.status(500).json({error: "Failed to read users!"});
//             return;
//         }
//         let users = JSON.parse(data);
//         let user = users.find(user => user.id === parseInt(req.params.id));
//         if (!user){
//             res.status(404).json({error: "User not found"});
//             return;
//         }
//         let updatedUser = req.body;
//         const updatedUsers = users.map(user => {
//             if (user.id === updatedUser.id) {
//                 return updatedUser;
//             }
//             return user;
//         });
//         fs.writeFile("users.json", JSON.stringify(updatedUsers, null, 2), (err) => {
//             if (err){
//                 res.status(500).json({error: "Failed to write users!"});
//                 return;
//             }
//             res.status(200).json({message: "User updated successfully"});
//         })
//     })
// })

app.patch("/users/:id", (req, res) => {
  fs.readFile("users.json", "utf-8", (err, data) => {
    if (err) {
      return res.status(500).json({ error: "Failed to read users!" });
    }

    let users = JSON.parse(data);

    const userId = parseInt(req.params.id);
    let user = users.find((user) => user.id === userId);

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    const updatedUser = { id: userId, ...user, ...req.body }; // Preserve ID from URL

    const updatedUsers = users.map((user) => {
      if (user.id === userId) {
        return updatedUser;
      }
      return user;
    });

    fs.writeFile("users.json", JSON.stringify(updatedUsers, null, 2), (err) => {
      if (err) {
        return res.status(500).json({ error: "Failed to write users!" });
      }
      res
        .status(200)
        .json({ message: "User updated successfully", user: updatedUser });
    });
  });
});

app.delete("/users/:id", (req, res) => {
  fs.readFile("users.json", "utf-8", (err, data) => {
    if (err) {
      return res.status(500).json({ error: "Failed to read users!" });
    }
    let users = JSON.parse(data);
    userId = parseInt(req.params.id);
    let exists = users.find((user) => user.id === userId);
    if (!exists) {
      return res.status(404).json({ error: "User not found" });
    }
    let updatedUsers = users.filter((user) => user.id !== userId);
    fs.writeFile("users.json", JSON.stringify(updatedUsers, null, 2), (err) => {
      if (err) {
        return res.status(500).json({ error: "Failed to write users!" });
      }
      res.status(200).json({ message: "User deleted successfully" });
    });
  });
});

app.get("/users/:id", (req, res) => {
  fs.readFile("users.json", "utf-8", (err, data) => {
    if (err) {
      return res.status(500).json({ error: "Failed to read users!" });
    }
    let users = JSON.parse(data);
    let userId = parseInt(req.params.id);
    let user = users.find((user) => user.id === userId);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.status(200).json({ "user found successfully ": user });
  });
});

app.get("/users/getByName", (req, res) => {
  fs.readFile("users.json", "utf-8", (err, data) => {
    if (err) {
      return res.status(500).json({ error: "Failed to read users!" });
    }
    let users = JSON.parse(data);
    let userName = req.query.name;
    let user = users.find((user) => user.name === userName);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.status(200).json({ "user found successfully ": user });
  });
});

app.get("/users/filter", (req, res) => {
  fs.readFile("users.json", "utf-8", (err, data) => {
    if (err) {
      return res.status(500).json({ error: "Failed to read users!" });
    }
    let users = JSON.parse(data);
    let minAge = req.query.minAge;
    users.filter((user) => user.age >= minAge);
    if (users.length === 0) {
      return res.status(404).json({ error: "No users found" });
    }
    res.status(200).json({ "users found successfully ": users });
  });
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
