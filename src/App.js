import React, { useState, useEffect } from "react";
import Web3 from "web3";
import "./App.css";

function App() {
  const [web3, setWeb3] = useState(null);
  const [account, setAccount] = useState(null);
  const [contract, setContract] = useState(null);

  // ✅ Кандидаттарды осында көбейтесің (id маңызды: 0,1,2,3...)
  const candidateList = [
    { id: 0, name: "Alice" },
    { id: 1, name: "Bob" },
    { id: 2, name: "Saddam Husein" },
    { id: 3, name: "Bashar Asad" },
    { id: 4, name: "Kim Chen Yn" },
  ];

  // ✅ votes-ті candidateList бойынша бастапқы қыламыз
  const [votes, setVotes] = useState(() => {
    const init = {};
    candidateList.forEach((c) => (init[c.id] = 0));
    return init;
  });

  const ABI = [
    {
      inputs: [{ internalType: "uint256", name: "candidateId", type: "uint256" }],
      name: "voteForCandidate",
      outputs: [],
      stateMutability: "nonpayable",
      type: "function",
    },
    {
      inputs: [{ internalType: "uint256", name: "candidateId", type: "uint256" }],
      name: "totalVotesFor",
      outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
      stateMutability: "view",
      type: "function",
    },
    {
      inputs: [{ internalType: "uint256", name: "", type: "uint256" }],
      name: "votes",
      outputs: [{ internalType: "uint256", name: "", type: "uint256" }],
      stateMutability: "view",
      type: "function",
    },
  ];

  const CONTRACT_ADDRESS = "0x6Aa044cb8d38f789Adf8bF4c4c323F57D518d0D1";

  useEffect(() => {
    if (window.ethereum) {
      const web3Instance = new Web3(window.ethereum);
      setWeb3(web3Instance);

      const contractInstance = new web3Instance.eth.Contract(ABI, CONTRACT_ADDRESS);
      setContract(contractInstance);
    } else {
      alert("Install MetaMask");
    }
  }, []);

  const connectWallet = async () => {
    try {
      const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
      setAccount(accounts[0]);
    } catch (error) {
      console.log(error);
    }
  };

  const vote = async (candidateId) => {
    if (!contract || !account) {
      alert("Connect MetaMask first");
      return;
    }

    try {
      await contract.methods.voteForCandidate(candidateId).send({ from: account });
      alert("Vote successful!");
    } catch (error) {
      console.log(error);
    }
  };

  const getVotes = async (candidateId) => {
    try {
      const result = await contract.methods.totalVotesFor(candidateId).call();
      setVotes((prev) => ({ ...prev, [candidateId]: result }));
    } catch (error) {
      console.log(error);
    }
  };

  const getAllVotes = async () => {
    for (const c of candidateList) {
      await getVotes(c.id);
    }
  };

  return (
    <div className="App">
      <h1>Voting DApp</h1>

      <button onClick={connectWallet}>Connect MetaMask</button>
      <p>Account: {account}</p>

      <h2>Vote</h2>
      {candidateList.map((c) => (
        <button key={c.id} onClick={() => vote(c.id)} style={{ margin: 6 }}>
          Vote for {c.name}
        </button>
      ))}

      <h2>Results</h2>
      <button onClick={getAllVotes}>Get Votes (All)</button>

      {candidateList.map((c) => (
        <p key={c.id}>
          {c.name} votes: {votes[c.id]}
        </p>
      ))}
    </div>
  );
}

export default App;