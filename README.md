# Web Shop App

An online marketplace where users can sell products, buy them or make offers, and rate
each other after a purchase.

## Features

- **Products**: publishing, editing, categories, images and location on a map
- **Buying**: purchases and offers, order overview for buyers and sellers
- **Trust**: reviews of buyers and sellers, reporting of users
- **Administration**: users, reviews, reports and suspicious users
- **Email notifications**

## Tech stack

| Part | Technologies |
|---|---|
| Backend | Node.js, Express 5, Nodemailer, Multer, data stored in text files |
| Frontend | React 19, React Router, Axios, OpenLayers |

## Running locally

Backend, on http://localhost:3000. For email notifications, create `bekend/.env` with your
own `EMAIL_USER` and `EMAIL_PASSWORD`:

```
cd bekend
npm install
node server.js
```

Frontend:

```
cd frontend/web-front
npm install
npm start
```

User data and credentials are not included in this repository.

## About

Team project for a web programming course at the Faculty of Technical Sciences,
University of Novi Sad.
