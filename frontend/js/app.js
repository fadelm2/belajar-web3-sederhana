import { WalletManager } from './wallet.js';
import { ContractManager } from './contract.js';
import { CONTRACT_ADDRESS } from './contract_config.js';

document.addEventListener('DOMContentLoaded', async () => {
  const wallet = new WalletManager();
  const contract = new ContractManager(wallet);

  // UI Elements
  const connectBtn = document.getElementById('connectBtn');
  const walletAddressEl = document.getElementById('walletAddress');
  const walletBalanceEl = document.getElementById('walletBalance');
  const networkBadgeEl = document.getElementById('networkBadge');
  const cardWalletEl = document.getElementById('cardWallet');
  
  const currentValueEl = document.getElementById('currentValue');
  const refreshBtn = document.getElementById('refreshBtn');
  const storageCardEl = document.getElementById('storageCard');

  const numberInput = document.getElementById('numberInput');
  const setBtn = document.getElementById('setBtn');
  const setForm = document.getElementById('setForm');

  const txLogsList = document.getElementById('txLogsList');
  const noLogsEl = document.getElementById('noLogs');

  const contractAddressLink = document.getElementById('contractAddressLink');

  // Set contract address display in UI
  if (contractAddressLink) {
    contractAddressLink.textContent = `${CONTRACT_ADDRESS.slice(0, 6)}...${CONTRACT_ADDRESS.slice(-4)}`;
    contractAddressLink.title = CONTRACT_ADDRESS;
  }

  // Initialize wallet manager
  await wallet.init();

  // If already connected, setup UI
  if (wallet.account) {
    contract.init();
    updateWalletUI();
    fetchContractValue();
    subscribeToEvents();
  }

  // Events setup
  connectBtn.addEventListener('click', async () => {
    try {
      connectBtn.disabled = true;
      connectBtn.innerHTML = '<span class="spinner-small"></span> Connecting...';
      
      const account = await wallet.connect();
      contract.init();
      
      addLog('Wallet connected', 'info', `Connected as ${account}`);
      updateWalletUI();
      fetchContractValue();
      subscribeToEvents();
    } catch (err) {
      addLog('Connection failed', 'error', err.message);
      showToast(err.message, 'error');
    } finally {
      connectBtn.disabled = false;
      connectBtn.innerHTML = 'Connect MetaMask';
    }
  });

  refreshBtn.addEventListener('click', async () => {
    await fetchContractValue();
  });

  setForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!wallet.account) {
      showToast('Please connect your MetaMask wallet first!', 'warning');
      return;
    }

    const valueStr = numberInput.value.trim();
    if (!valueStr || isNaN(valueStr)) {
      showToast('Please enter a valid number', 'warning');
      return;
    }

    const value = parseInt(valueStr, 10);
    try {
      setBtn.disabled = true;
      setBtn.innerHTML = '<span class="spinner-small"></span> Sending...';
      
      addLog('Initiating transaction', 'pending', `Set number to ${value}`);
      
      const promiEvent = contract.setNumber(value, wallet.account);

      promiEvent.on('transactionHash', (hash) => {
        addLog('Transaction hash generated', 'pending', `Hash: ${hash}`, hash);
        showToast('Transaction submitted to network', 'info');
      });

      promiEvent.on('receipt', (receipt) => {
        addLog('Transaction successful', 'success', `Confirmed in block ${receipt.blockNumber}`, receipt.transactionHash);
        showToast('Value stored successfully! ✅', 'success');
        fetchContractValue();
        updateWalletUI(); // Refresh balance
        numberInput.value = '';
        setBtn.disabled = false;
        setBtn.innerHTML = 'Set Number';
      });

      promiEvent.on('error', (err) => {
        console.error("Transaction failed", err);
        addLog('Transaction failed', 'error', err.message);
        showToast('Transaction failed ❌', 'error');
        setBtn.disabled = false;
        setBtn.innerHTML = 'Set Number';
      });

    } catch (err) {
      addLog('Execution error', 'error', err.message);
      showToast(err.message, 'error');
      setBtn.disabled = false;
      setBtn.innerHTML = 'Set Number';
    }
  });

  // Wallet events
  wallet.onAccountChanged(async (account) => {
    if (account) {
      addLog('Account changed', 'info', `Switched to ${account}`);
      updateWalletUI();
      contract.init();
      fetchContractValue();
    } else {
      addLog('Wallet disconnected', 'warning', 'No accounts connected');
      resetUI();
    }
  });

  wallet.onChainChanged(async (chainId) => {
    addLog('Network changed', 'info', `Switched to chain ${chainId}`);
    updateWalletUI();
    contract.init();
    fetchContractValue();
  });

  // Helper Functions
  async function updateWalletUI() {
    if (!wallet.account) return;
    
    const balance = await wallet.getBalance();
    const network = await wallet.getNetworkName();

    walletAddressEl.textContent = `${wallet.account.slice(0, 6)}...${wallet.account.slice(-4)}`;
    walletAddressEl.title = wallet.account;
    walletBalanceEl.textContent = `${balance} ETH`;
    
    networkBadgeEl.textContent = network;
    networkBadgeEl.className = 'badge';
    if (network.includes('Hardhat') || network.includes('Local')) {
      networkBadgeEl.classList.add('badge-local');
    } else if (network.includes('Sepolia')) {
      networkBadgeEl.classList.add('badge-sepolia');
    } else if (network.includes('Mainnet')) {
      networkBadgeEl.classList.add('badge-mainnet');
    } else {
      networkBadgeEl.classList.add('badge-unknown');
    }

    cardWalletEl.classList.add('connected');
    connectBtn.style.display = 'none';
  }

  async function fetchContractValue() {
    if (!contract.contract) return;
    try {
      currentValueEl.classList.add('loading-text');
      currentValueEl.textContent = '...';
      refreshBtn.classList.add('spinning');
      
      const value = await contract.getNumber();
      currentValueEl.textContent = value;
      currentValueEl.classList.remove('loading-text');
    } catch (err) {
      currentValueEl.textContent = 'Error';
      currentValueEl.classList.remove('loading-text');
      showToast('Could not fetch storage value. Check contract deployment.', 'error');
    } finally {
      refreshBtn.classList.remove('spinning');
    }
  }

  function subscribeToEvents() {
    if (!contract.contract) return;
    // Attempt real-time event listening
    try {
      // note: contract.events requires a websocket connection, fallback to polling or manual triggers if it errors
      contract.contract.events.NumberChanged()
        .on('data', (event) => {
          const newNum = event.returnValues.newNumber.toString();
          addLog('Contract Event: NumberChanged', 'success', `Value updated to ${newNum} by ${event.transactionHash.slice(0,10)}...`);
          currentValueEl.textContent = newNum;
        })
        .on('error', (err) => {
          console.warn("Event subscription error (possibly HTTP provider limitation):", err);
        });
    } catch (err) {
      console.warn("Realtime events not supported on current network connection.", err);
    }
  }

  function resetUI() {
    walletAddressEl.textContent = 'Not Connected';
    walletBalanceEl.textContent = '0.0000 ETH';
    networkBadgeEl.textContent = 'None';
    networkBadgeEl.className = 'badge badge-disconnected';
    cardWalletEl.classList.remove('connected');
    connectBtn.style.display = 'block';
    currentValueEl.textContent = '—';
  }

  // Activity Log Manager
  function addLog(title, status, detail, txHash = null) {
    if (noLogsEl) noLogsEl.remove();

    const logItem = document.createElement('li');
    logItem.className = `log-item log-${status}`;

    const icon = getStatusIcon(status);
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });

    let hashMarkup = '';
    if (txHash) {
      hashMarkup = `<span class="log-hash" onclick="navigator.clipboard.writeText('${txHash}'); alert('Copied transaction hash!')" title="Click to copy hash">📋 ${txHash.slice(0, 10)}...</span>`;
    }

    logItem.innerHTML = `
      <div class="log-header">
        <span class="log-icon">${icon}</span>
        <span class="log-title">${title}</span>
        <span class="log-time">${time}</span>
      </div>
      <div class="log-detail">${detail} ${hashMarkup}</div>
    `;

    txLogsList.insertBefore(logItem, txLogsList.firstChild);
  }

  function getStatusIcon(status) {
    switch (status) {
      case 'success': return '✅';
      case 'error': return '❌';
      case 'pending': return '⏳';
      case 'warning': return '⚠️';
      default: return 'ℹ️';
    }
  }

  // Toast System
  function showToast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    
    const icon = getStatusIcon(type);
    toast.innerHTML = `
      <span class="toast-icon">${icon}</span>
      <span class="toast-msg">${message}</span>
    `;

    container.appendChild(toast);
    
    // Animate In
    setTimeout(() => {
      toast.classList.add('visible');
    }, 10);

    // Animate Out & Destroy
    setTimeout(() => {
      toast.classList.remove('visible');
      setTimeout(() => {
        toast.remove();
      }, 300);
    }, 3500);
  }
});
