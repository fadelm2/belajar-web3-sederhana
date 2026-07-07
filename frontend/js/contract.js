// Responsible for instantiating the Web3 Contract and executing read and write calls.
import { CONTRACT_ADDRESS, CONTRACT_ABI } from './contract_config.js';

export class ContractManager {
  constructor(walletManager) {
    this.walletManager = walletManager;
    this.contract = null;
  }

  init() {
    if (!this.walletManager || !this.walletManager.web3) {
      console.warn("Wallet Manager or Web3.js instance not found. Cannot initialize contract.");
      return;
    }
    try {
      this.contract = new this.walletManager.web3.eth.Contract(CONTRACT_ABI, CONTRACT_ADDRESS);
    } catch (err) {
      console.error("Failed to initialize contract instance", err);
    }
  }

  async getNumber() {
    if (!this.contract) {
      throw new Error("Contract not initialized. Deploy contract or verify configuration.");
    }
    // Read operation (call)
    const result = await this.contract.methods.getNumber().call();
    return result.toString();
  }

  setNumber(value, fromAccount) {
    if (!this.contract) {
      throw new Error("Contract not initialized. Deploy contract or verify configuration.");
    }
    // Write operation (send)
    // Returns the PromiEvent from web3.js so the caller can listen to 'transactionHash', 'receipt', 'error', etc.
    return this.contract.methods.setNumber(value).send({ from: fromAccount });
  }
}
