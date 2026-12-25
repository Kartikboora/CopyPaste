## Overview

CopyPasteVault is a cloud-based cross-device content synchronization platform that enables users to securely store, organize, search, and access copied content across multiple devices.

Instead of sending links, code snippets, notes, PDFs, and documents to yourself through messaging applications, CopyPasteVault acts as a personal vault where copied content can be saved and instantly accessed from any authenticated device.

The platform is designed as a scalable backend-focused system featuring secure authentication, real-time synchronization, file storage, caching, and event-driven processing.

---

## Problem Statement

Users frequently switch between laptops, phones, tablets, and desktops while working.

Common workflows often involve:

* Sending code snippets to yourself via WhatsApp
* Saving links in Telegram Saved Messages
* Emailing documents to yourself
* Copying notes between devices manually

These approaches are fragmented, difficult to organize, and inefficient.

CopyPasteVault provides a centralized solution for storing and retrieving copied content from anywhere.

---

## System Architecture

[![Runtime Architecture](docs/RuntimeArchitecture.png)](docs/RuntimeArchitecture.png)

---

## Backend Workflow

[![Runtime Architecture](docs/SpringbootComponentArchitecture.png)](docs/SpringbootComponentArchitecture.png)

---
## Key Features

### User Authentication

* User registration and login
* JWT-based authentication
* Secure session management

### Personal Vault

Store and organize:

* Text snippets
* Code snippets
* URLs
* Notes
* Images
* PDFs
* Documents

### Cross-Device Access

Access vault content from:

* Laptop
* Desktop
* Tablet
* Mobile Browser

### Clipboard History

Maintain a searchable history of previously saved content.

### Search Engine

Quickly locate saved content using:

* Keywords
* Categories
* Tags
* Content type filters

### Categories

Automatically organize content into:

* Code
* Links
* Notes
* Documents
* Images

### File Storage

Upload and retrieve:

* PDF files
* DOCX files
* Images
* Other supported documents

### Real-Time Synchronization

Using WebSockets, newly added content becomes visible across all logged-in devices without requiring manual page refreshes.

### Device Management

Track and manage connected devices:

* Laptop
* Phone
* Tablet
* Desktop

### Favorites

Pin frequently used content for quick access.

### Expiring Snippets

Create temporary entries that automatically expire after a configured duration.

### Shared Vaults (Future)

Share snippets and documents with teammates or collaborators.

### Save Content

1. User submits content from any device.
2. Backend validates the request.
3. Content metadata is stored in PostgreSQL.
4. Files are uploaded to cloud storage.
5. Cache is updated in Redis.
6. WebSocket events notify connected devices.
7. Kafka events are published for downstream services.

### Retrieve Content

1. User requests vault history.
2. Frequently accessed entries are served from Redis.
3. Remaining data is fetched from PostgreSQL.
4. Results are returned to the frontend.

### Real-Time Updates

1. Content is saved.
2. Backend publishes WebSocket event.
3. Connected devices receive updates instantly.
4. Newly saved content appears without page refresh.
---

## Tech Stack

### Frontend

* React
* Tailwind CSS

### Backend

* Spring Boot
* Spring Security
* JWT Authentication

### Database

* MYSQL

### Cache

* Redis

### Real-Time Communication

* WebSockets

### File Storage

* AWS S3 / Cloudflare R2

### Containerization

* Docker

### Deployment

* AWS EC2

---

## Learning Outcomes

This project demonstrates:

* Backend API development
* Authentication and authorization
* Database design
* Real-time communication
* Distributed systems concepts
* Caching strategies
* Cloud storage integration
* System design and scalability

---

## Why CopyPasteVault?

CopyPasteVault eliminates the need to use messaging applications, emails, or notes as temporary storage when transferring information between devices.

It provides a centralized, searchable, secure, and scalable solution for managing copied content across a user's digital ecosystem.
