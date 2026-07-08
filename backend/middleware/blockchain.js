const { ethers } = require('ethers');

const RPC_URL = 'https://rpc-amoy.polygon.technology';

const ABI = [
  'function registerDocument(string memory hash, string memory filename) public',
  'function verifyDocument(string memory hash) public view returns (bool)',
  'function getDocument(string memory hash) public view returns (string memory, string memory, uint256)',
  'function getTotalDocuments() public view returns (uint256)',
  'event DocumentRegistered(string hash, string filename, uint256 timestamp)'
];

function getContract() {
  const privateKey = process.env.PRIVATE_KEY;
  const contractAddress = process.env.CONTRACT_ADDRESS;

  if (!privateKey || !contractAddress) {
    throw new Error('PRIVATE_KEY and CONTRACT_ADDRESS must be configured');
  }

  const provider = new ethers.JsonRpcProvider(RPC_URL);
  const wallet = new ethers.Wallet(privateKey, provider);
  return new ethers.Contract(contractAddress, ABI, wallet);
}

async function registerDocument(hash, filename) {
  const privateKey = process.env.PRIVATE_KEY;
  const contractAddress = process.env.CONTRACT_ADDRESS;
  if (!privateKey || !contractAddress) {
    console.log('Blockchain skipped: PRIVATE_KEY or CONTRACT_ADDRESS not configured');
    return null;
  }
  const contract = getContract();
  const tx = await contract.registerDocument(hash, filename);
  const receipt = await tx.wait();
  return receipt.hash;
}

async function verifyDocument(hash) {
  const contract = getContract();
  return await contract.verifyDocument(hash);
}

module.exports = { registerDocument, verifyDocument };
