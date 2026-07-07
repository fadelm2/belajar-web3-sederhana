// Responsible for connecting MetaMask, listening to accounts and chain changes, and fetching ETH balance.

export class WalletManager {
  constructor() {
    this.web3 = null;
    this.account = null;
    this.onAccountChangedCallback = null;
    this.onChainChangedCallback = null;
  }

  isMetaMaskInstalled() {
    return typeof window.ethereum !== 'undefined';
  }

  async init() {
    if (this.isMetaMaskInstalled()) {
      // Initialize web3 instance using external Web3.js library loaded via CDN
      this.web3 = new window.Web3(window.ethereum);
      
      try {
        // Fetch already connected accounts
        const accounts = await this.web3.eth.getAccounts();
        if (accounts.length > 0) {
          this.account = accounts[0];
        }
      } catch (err) {
        console.error("Failed to get accounts during initialization", err);
      }

      // Event Listener for Account Swapping
      window.ethereum.on('accountsChanged', (accounts) => {
        this.account = accounts.length > 0 ? accounts[0] : null;
        if (this.onAccountChangedCallback) {
          this.onAccountChangedCallback(this.account);
        }
      });

      // Event Listener for Network Switching
      window.ethereum.on('chainChanged', (chainId) => {
        if (this.onChainChangedCallback) {
          this.onChainChangedCallback(chainId);
        }
      });
    }
  }

  async connect() {
    if (!this.isMetaMaskInstalled()) {
      throw new Error("MetaMask is not installed. Please install MetaMask extension!");
    }
    
    const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
    this.account = accounts[0];
    return this.account;
  }

  async getBalance() {
    if (!this.web3 || !this.account) return "0";
    try {
      const balanceWei = await this.web3.eth.getBalance(this.account);
      const balanceEth = this.web3.utils.fromWei(balanceWei, 'ether');
      return parseFloat(balanceEth).toFixed(4);
    } catch (err) {
      console.error("Failed to fetch balance", err);
      return "0";
    }
  }

  async getNetworkName() {
    if (!this.web3) return "None";
    try {
      const chainId = await this.web3.eth.getChainId();
      switch (Number(chainId)) {
        case 1:
          return "Ethereum Mainnet";
        case 11155111:
          return "Sepolia Testnet";
        case 31337:
          return "Hardhat Local";
        case 1337:
          return "Localhost";
        default:
          return `Chain ${chainId}`;
      }
    } catch (err) {
      console.error("Failed to get chainId", err);
      return "Unknown Network";
    }
  }
}
