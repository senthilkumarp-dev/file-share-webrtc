# 🔄 Browser-to-Browser File Sharing (P2P)  
A modern, responsive, serverless file-sharing application built using **Angular 20**, **PeerJS**, and **WebRTC**.  
This app allows two browsers to connect directly and transfer files without using any backend or cloud server.

---

## 🚀 Features  
- 100% Peer-to-Peer file transfer  
- No backend, no database, no file storage  
- Highly secure (data never leaves users' devices)  
- Powered by WebRTC Data Channels  
- Modern UI with gradient theme  
- Works on desktop, tablet, and mobile  
- Fast file transfer within the local network or over the internet  

---

# 🏗️ **Technologies Used**

## 1. **Angular 20 (Zoneless Mode)**
### ✔ Why it's used:
- Provides a modern SPA framework with component-based design  
- Uses **signals** for high-performance reactivity  
- Zoneless mode improves speed & reduces change detection overhead  
- Great for building real-time UI updates  
- Template syntax like `@if`, `@for` simplifies views  

### ✔ What it does in the app:
- Manages UI states: *idle → hosting → joining → connected*  
- Handles file selection, sending, receiving & displaying files  
- Manages reactive state using **signals**  
- Renders fully responsive and modern UI  

---

## 2. **PeerJS**
### ✔ Why it's used:
- Simplifies WebRTC peer connections  
- Handles:
  - Peer ID generation  
  - Signaling  
  - Discovery via public signaling server  
- Removes the complexity of writing raw WebRTC logic  
- Zero backend required  

### ✔ What it does in the app:
- Connects two browsers  
- Establishes WebRTC Data Channel  
- Sends file binary data from one peer to another  
- Receives messages through the P2P connection  

---

## 3. **WebRTC (via PeerJS)**
### ✔ Why it's used:
- Browser-native real-time communication  
- Enables direct device-to-device file transfer  
- No server required for data exchange  
- High-speed, encrypted P2P channels

### ✔ What it does:
- Transfers raw binary file data  
- Ensures encryption and fast delivery  
- Works behind NAT using STUN servers  

---

## 4. **TypeScript**
### ✔ Why it's used:
- Strong typing improves reliability  
- Helps avoid runtime errors  
- Works seamlessly with Angular  

---

## 5. **HTML / SCSS + Gradient UI**
### ✔ Why it's used:
- Provides modern interface styling  
- Gradient backgrounds create premium-quality design  
- Responsive layout adapts to all device sizes  

---

# 🔧 **How the Application Works (Workflow)**

This is the full **end-to-end lifecycle** of the P2P file-sharing app:

---

## 🟦 1. User A creates a session  
- User clicks "**Create Session**"  
- A new **PeerJS instance** is created  
- The PeerJS server assigns a unique **Peer ID**  
- User A shares this ID with User B  

---

## 🟩 2. User B joins using the session ID  
- User B enters the Peer ID  
- A PeerJS connection is established:  
  `peer.connect(peerId)`  
- WebRTC negotiation begins  
- A P2P channel is established  

---

## 🟧 3. WebRTC DataChannel is created  
- After handshake:  
  - Browsers connect directly  
  - No server or cloud involved  
- Channel is encrypted and fast  

---

## 🟪 4. File Sending  
- User selects a file  
- The file is read as **ArrayBuffer**  
- Payload sent:  
  ```ts
  { name: file.name, type: file.type, data: ArrayBuffer }
WebRTC sends binary fast

🟨 5. Receiving File

Other peer receives data

Converts binary → Blob → Object URL

File is shown in UI

User can click “Download”

🟥 6. Clean Up

On reset or exit:

Peer is destroyed

Active DataChannels are closed

Object URLs are revoked

Signals cleared

📊 Architecture Diagram (Simple)
User A (Browser)               User B (Browser)
───────────────                ───────────────
      │                                │
      │  1. Generate Peer ID           │
      │──────────────►                 │
      │                                │
      │        Share Peer ID           │
      │◄───────────────                │
      │                                │
      │  2. Connect to Peer ID         │
      │──────────────────────────────► │
      │                                │
      │        WebRTC Handshake        │
      │◄────────────────────────────── │
      │                                │
      │  3. P2P Data Channel Open      │
      │──────────────────────────────► │
      │                                │
      │     SEND FILE over WebRTC      │
      │──────────────────────────────► │
      │                                │
      │     RECEIVE BINARY DATA        │
      │◄────────────────────────────── │

🔐 Security Notes

Files never touch a server

WebRTC channels are encrypted (DTLS/SRTP)

Only peers with session ID can connect

No data logs stored anywhere