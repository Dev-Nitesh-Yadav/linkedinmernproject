import mongoose from "mongoose";
import { faker } from "@faker-js/faker";
import User from "../models/user.model.js";
import Post from "../models/post.model.js";
import Connection from "../models/connection.model.js";
import Notification from "../models/notification.model.js";

const MONGO_URI =
  "mongodb+srv://nitesh05446:Nitesh123@cluster0.zjjhzov.mongodb.net/Link"; // Replace with your actual MONGO_URI

mongoose
  .connect(MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(async () => {
    console.log("MongoDB connected for seeding...");

    // Create fake users
    const users = [];
    for (let i = 0; i < 10; i++) {
      users.push({
        firstName: faker.person.firstName(),
        lastName: faker.person.lastName(),
        userName: faker.internet.username(),
        email: faker.internet.email(),
        password: faker.internet.password(),
        profileImage: faker.image.avatar(),
        coverImage: faker.image.urlPicsumPhotos(),
        headline: faker.person.jobTitle(),
        skills: [faker.person.jobArea(), faker.person.jobType()],
        education: [
          {
            college: faker.company.name(),
            degree: faker.person.jobType(),
            fieldOfStudy: faker.person.jobArea(),
          },
        ],
        location: faker.location.country(),
        gender: faker.helpers.arrayElement(["male", "female", "other"]),
        experience: [
          {
            title: faker.person.jobTitle(),
            company: faker.company.name(),
            description: faker.lorem.sentence(),
          },
        ],
        connection: [],
      });
    }

    await User.insertMany(users);
    console.log("Users seeded!");

    // Fetch users and posts from DB for seeding
    const dbUsers = await User.find();
    const dbPosts = await Post.find();

    // Create fake posts
    const posts = [];
    for (let i = 0; i < 10; i++) {
      const author = dbUsers[Math.floor(Math.random() * dbUsers.length)]._id;
      const likes = faker.helpers.arrayElements(
        dbUsers.map((u) => u._id),
        { min: 0, max: 5 }
      );
      const comments = Array.from({
        length: faker.number.int({ min: 0, max: 3 }),
      }).map(() => ({
        content: faker.lorem.sentence(),
        user: dbUsers[Math.floor(Math.random() * dbUsers.length)]._id,
      }));
      posts.push({
        author,
        description: faker.lorem.paragraph(),
        image: faker.image.urlPicsumPhotos(),
        like: likes,
        comment: comments,
      });
    }
    await Post.insertMany(posts);
    console.log("Posts seeded!");

    // Create fake connections
    const connections = [];
    for (let i = 0; i < 10; i++) {
      const sender = dbUsers[Math.floor(Math.random() * dbUsers.length)]._id;
      let receiver;
      do {
        receiver = dbUsers[Math.floor(Math.random() * dbUsers.length)]._id;
      } while (receiver === sender);
      const statusOptions = ["pending", "accepted", "rejected"];
      const status = faker.helpers.arrayElement(statusOptions);
      connections.push({ sender, receiver, status });
    }
    await Connection.insertMany(connections);
    console.log("Connections seeded!");

    // Create fake notifications
    const notifications = [];
    const types = ["like", "comment", "connectionAccepted"];
    for (let i = 0; i < 10; i++) {
      const receiver = dbUsers[Math.floor(Math.random() * dbUsers.length)]._id;
      const relatedUser =
        dbUsers[Math.floor(Math.random() * dbUsers.length)]._id;
      const type = faker.helpers.arrayElement(types);
      let relatedPost = null;
      if (type === "like" || type === "comment") {
        relatedPost = dbPosts[Math.floor(Math.random() * dbPosts.length)]._id;
      }
      notifications.push({ receiver, type, relatedUser, relatedPost });
    }
    await Notification.insertMany(notifications);
    console.log("Notifications seeded!");
    mongoose.disconnect();
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
  });
