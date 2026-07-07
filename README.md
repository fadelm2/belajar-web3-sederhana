# 🚀 Simple Web3 DApp using Web3.js & Solidity

A simple decentralized application (DApp) built with **Solidity**, **Web3.js**, and **Hardhat**. This project demonstrates how a frontend web application interacts with an Ethereum Smart Contract through MetaMask.

---

## 📖 Features

- Connect MetaMask Wallet
- Read data from Smart Contract
- Write data to Blockchain
- Display Transaction Status
- Support Local Hardhat Network
- Easily Deployable to Sepolia Testnet

---

## 🛠 Tech Stack

### Smart Contract

- Solidity
- Hardhat
- OpenZeppelin

### Frontend

- HTML5
- CSS3
- JavaScript ES6
- Web3.js

### Wallet

- MetaMask

---

## 📂 Project Structure

```text
simple-web3-dapp/
│
├── contracts/
│   └── SimpleStorage.sol
│
├── frontend/
│   ├── css/
│   ├── js/
│   └── index.html
│
├── scripts/
├── test/
├── hardhat.config.js
├── package.json
└── README.md
```

---

## 📦 Installation

Clone repository

```bash
git clone https://github.com/username/simple-web3-dapp.git
```

Move into project

```bash
cd simple-web3-dapp
```

Install dependencies

```bash
npm install
```

---

## ▶️ Compile Smart Contract

```bash
npx hardhat compile
```

---

## 🚀 Deploy Smart Contract

Local Network

```bash
npx hardhat node
```

Deploy

```bash
npx hardhat run scripts/deploy.js --network localhost
```

Sepolia

```bash
npx hardhat run scripts/deploy.js --network sepolia
```

---

## 🌐 Run Frontend

Example using Live Server

```bash
cd frontend
```

Open

```
http://localhost:5500
```

---

## 🔗 Connect MetaMask

1. Install MetaMask
2. Connect Wallet
3. Select Correct Network
4. Approve Connection

---

## 📄 Smart Contract Example

```solidity
contract SimpleStorage {

    uint256 private number;

    function setNumber(uint256 _number) public {
        number = _number;
    }

    function getNumber() public view returns(uint256){
        return number;
    }

}
```

---

## 📱 Application Flow

```text
User
   │
   ▼
Frontend (HTML/CSS/JS)
   │
   ▼
Web3.js
   │
   ▼
MetaMask
   │
   ▼
Ethereum Network
   │
   ▼
Smart Contract
```

---

## 📁 Frontend Modules

### wallet.js

Responsible for:

- Connect Wallet
- Get Current Account
- Listen Account Changes

---

### contract.js

Responsible for:

- Initialize Contract
- Read Contract
- Write Contract

---

### app.js

Responsible for:

- UI Events
- Button Actions
- Display Results

---

## 📋 Environment Variables

Create `.env`

```env
PRIVATE_KEY=
SEPOLIA_RPC_URL=
ETHERSCAN_API_KEY=
```

---

## 🧪 Testing

```bash
npx hardhat test
```

---

## 📷 Screenshot

```
+--------------------------------------+
|          Simple Web3 DApp            |
|--------------------------------------|
| Wallet : 0x123...abcd                |
|                                      |
| Current Value : 100                  |
|                                      |
| [ Input Number ]                     |
|                                      |
| [ Set Number ]                       |
|                                      |
| Transaction Success ✅                |
+--------------------------------------+
```

---

## 📚 Learning Objectives

This project helps understand:

- Solidity Basics
- Smart Contract Deployment
- Web3.js Integration
- MetaMask Connection
- Blockchain Transactions
- Gas Fees
- Ethereum Networks

---

## 🔒 License

MIT License

---

## 👨‍💻 Author

Your Name

GitHub:
https://github.com/yourusername