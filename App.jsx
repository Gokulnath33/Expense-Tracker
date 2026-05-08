import { useState, useEffect } from 'react';
import axios from 'axios';
import { Trash2, TrendingUp, TrendingDown, DollarSign } from 'lucide-react';

const API_URL = 'http://localhost:5000/api/transactions';

function App() {
  const [transactions, setTransactions] = useState([]);
  const [text, setText] = useState('');
  const [amount, setAmount] = useState('');
  const [type, setType] = useState('debit');

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const res = await axios.get(API_URL);
      setTransactions(res.data);
    } catch (error) {
      console.error('Error fetching transactions:', error);
    }
  };

  const addTransaction = async (e) => {
    e.preventDefault();
    if (!text || !amount) return;

    try {
      const res = await axios.post(API_URL, {
        description: text,
        amount: parseFloat(amount),
        type
      });
      setTransactions([res.data, ...transactions]);
      setText('');
      setAmount('');
    } catch (error) {
      console.error('Error adding transaction:', error);
    }
  };

  const deleteTransaction = async (id) => {
    try {
      await axios.delete(`${API_URL}/${id}`);
      setTransactions(transactions.filter(t => t.id !== id));
    } catch (error) {
      console.error('Error deleting transaction:', error);
    }
  };

  // Calculate totals
  const amounts = transactions.map(transaction => ({
    amount: transaction.amount,
    type: transaction.type
  }));

  const income = amounts
    .filter(item => item.type === 'credit')
    .reduce((acc, item) => (acc += item.amount), 0)
    .toFixed(2);

  const expense = amounts
    .filter(item => item.type === 'debit')
    .reduce((acc, item) => (acc += item.amount), 0)
    .toFixed(2);

  const total = (income - expense).toFixed(2);

  const formatDate = (dateString) => {
    const options = { year: 'numeric', month: 'short', day: 'numeric' };
    return new Date(dateString).toLocaleDateString(undefined, options);
  };

  return (
    <div className="app-container">
      <div className="glass-panel header">
        <h1>Expense Tracker</h1>
        <p>Manage your finances with style</p>
        
        <div className="balance-card">
          <h2>Your Balance</h2>
          <div className="balance-amount">${total}</div>
        </div>

        <div className="summary-container">
          <div className="summary-box">
            <h3>Income <TrendingUp size={16} style={{display:'inline', marginLeft:'4px', verticalAlign:'sub'}} /></h3>
            <div className="amount credit">+${income}</div>
          </div>
          <div className="summary-box">
            <h3>Expense <TrendingDown size={16} style={{display:'inline', marginLeft:'4px', verticalAlign:'sub'}} /></h3>
            <div className="amount debit">-${expense}</div>
          </div>
        </div>
      </div>

      <div className="glass-panel transaction-form">
        <h3>Add new transaction</h3>
        <form onSubmit={addTransaction}>
          <div className="form-group">
            <label htmlFor="text">Description</label>
            <input 
              type="text" 
              id="text" 
              className="form-control"
              value={text} 
              onChange={(e) => setText(e.target.value)} 
              placeholder="e.g., Salary, Groceries" 
            />
          </div>
          
          <div className="form-group" style={{marginTop: '1rem'}}>
            <label htmlFor="amount">Amount</label>
            <div style={{position: 'relative'}}>
              <DollarSign size={18} style={{position: 'absolute', left: '10px', top: '12px', color: '#94a3b8'}} />
              <input 
                type="number" 
                id="amount" 
                className="form-control"
                style={{paddingLeft: '2rem'}}
                value={amount} 
                onChange={(e) => setAmount(e.target.value)} 
                placeholder="0.00" 
                step="0.01"
              />
            </div>
          </div>

          <div className="form-group" style={{marginTop: '1rem'}}>
            <label>Type</label>
            <div className="type-selector">
              <button 
                type="button" 
                className={`type-btn credit ${type === 'credit' ? 'active' : ''}`}
                onClick={() => setType('credit')}
              >
                Credit
              </button>
              <button 
                type="button" 
                className={`type-btn debit ${type === 'debit' ? 'active' : ''}`}
                onClick={() => setType('debit')}
              >
                Debit
              </button>
            </div>
          </div>

          <button className="submit-btn" type="submit" style={{width: '100%', marginTop: '1.5rem'}}>
            Add Transaction
          </button>
        </form>
      </div>

      <div className="glass-panel transaction-list-container">
        <h3>History</h3>
        {transactions.length === 0 ? (
          <div className="empty-state">No transactions yet</div>
        ) : (
          <ul className="transaction-list">
            {transactions.map(transaction => (
              <li key={transaction.id} className={`transaction-item ${transaction.type}`}>
                <div className="transaction-info">
                  <span className="transaction-desc">{transaction.description}</span>
                  <span className="transaction-date">{formatDate(transaction.date)}</span>
                </div>
                <div className="transaction-right">
                  <span className={`transaction-amount ${transaction.type}`}>
                    {transaction.type === 'credit' ? '+' : '-'}${transaction.amount.toFixed(2)}
                  </span>
                  <button onClick={() => deleteTransaction(transaction.id)} className="delete-btn">
                    <Trash2 size={18} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

export default App;
