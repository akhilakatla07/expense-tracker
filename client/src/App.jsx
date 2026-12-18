import { useState, useEffect } from 'react'
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis } from 'recharts'

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#FF4560']

function App() {
  const [expenses, setExpenses] = useState([])
  const [title, setTitle] = useState('')
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('Food')
  const [budget, setBudget] = useState(5000)
  const [filter, setFilter] = useState('All')

  const fetchExpenses = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/expenses')
      setExpenses(await res.json())
    } catch (e) { console.log(e) }
  }
  useEffect(() => { fetchExpenses() }, [])

  const addExpense = async (e) => {
    e.preventDefault()
    if (!title || !amount) return alert('Title & Amount ivvu')
    await fetch('http://localhost:5000/api/expenses', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, amount: Number(amount), category })
    })
    setTitle(''); setAmount(''); fetchExpenses()
  }
  const deleteExpense = async (id) => {
    await fetch(`http://localhost:5000/api/expenses/${id}`, { method: 'DELETE' })
    fetchExpenses()
  }

  const total = expenses.reduce((s, ex) => s + ex.amount, 0)
  const filtered = filter === 'All' ? expenses : expenses.filter(ex => ex.category === filter)

  // Chart data - category wise
  const chartData = ['Food', 'Travel', 'Shopping', 'Rent', 'Other'].map(cat => ({
    name: cat, value: expenses.filter(ex => ex.category === cat).reduce((s, ex) => s + ex.amount, 0)
  })).filter(d => d.value > 0)

  // AI Insight Logic
  const topCat = chartData.length ? [...chartData].sort((a, b) => b.value - a.value)[0] : null
  const percent = budget ? Math.round((total / budget) * 100) : 0
  let  insight = "Add more expenses - I will analyze!"
if (topCat && total > 0) {
  if (percent >= 100) insight = `⚠️ Budget crossed! You spent ₹${topCat.value} on ${topCat.name} - your top spend.`
  else if (percent >= 80) insight = `⚠️ Budget 80% used! You spent ₹${topCat.value} on ${topCat.name} - your top spend.`
  else insight = `✅ Super! You spent ₹${topCat.value} on ${topCat.name} - this is your top spend. You are within budget (${percent}%).`
}

  return (
    <div style={{ maxWidth: '800px', margin: '20px auto', fontFamily: 'Arial', padding: '15px' }}>
      <h1 style={{ textAlign: 'center' }}>💰 Smart Expense Tracker</h1>

      {/* BUDGET + AI */}
      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, background: '#f0f8ff', padding: '15px', borderRadius: '10px' }}>
          <b>🎯 Monthly Budget</b><br />
          ₹ <input type="number" value={budget} onChange={e => setBudget(Number(e.target.value))} style={{ width: '80px', padding: '5px' }} />
          <div style={{ background: '#ddd', height: '12px', borderRadius: '10px', marginTop: '10px' }}>
            <div style={{ width: `${Math.min(percent, 100)}%`, background: percent >= 100 ? 'red' : percent >= 80 ? 'orange' : 'green', height: '12px', borderRadius: '10px' }}></div>
          </div>
          <small>Total ₹{total} / ₹{budget} - {percent}% used</small>
        </div>
        <div style={{ flex: 1, background: '#fff8e1', padding: '15px', borderRadius: '10px' }}>
          <b>🤖 AI Insight</b><p style={{ margin: '5px 0' }}>{insight}</p>
        </div>
      </div>

      {/* ADD FORM */}
      <form onSubmit={addExpense} style={{ display: 'flex', gap: '10px', margin: '20px 0', flexWrap: 'wrap' }}>
        <input value={title} onChange={e => setTitle(e.target.value)} placeholder="What did you buy?" style={{ flex: 1, padding: '10px' }} />
        <input value={amount} onChange={e => setAmount(e.target.value)} type="number" placeholder="₹" style={{ width: '100px', padding: '10px' }} />
        <select value={category} onChange={e => setCategory(e.target.value)} style={{ padding: '10px' }}>
          <option>Food</option><option>Travel</option><option>Shopping</option><option>Rent</option><option>Other</option>
        </select>
        <button style={{ padding: '10px 20px', background: '#2ecc71', color: 'white', border: 'none', cursor: 'pointer' }}>Add +</button>
      </form>

      {/* FILTER */}
      <div style={{ marginBottom: '10px' }}>
        Filter: {['All', 'Food', 'Travel', 'Shopping', 'Rent', 'Other'].map(c =>
          <button key={c} onClick={() => setFilter(c)} style={{ marginRight: '5px', padding: '5px 10px', background: filter === c ? '#333' : '#eee', color: filter === c ? 'white' : 'black', border: 'none', cursor: 'pointer', borderRadius: '15px' }}>{c}</button>
        )}
      </div>

      {/* CHART */}
      {chartData.length > 0 && (
        <div style={{ height: '220px', background: '#fafafa', borderRadius: '10px', padding: '10px' }}>
          <b>📊 Category Wise Spend</b>
          <ResponsiveContainer width="100%" height="90%">
            <PieChart><Pie data={chartData} dataKey="value" nameKey="name" outerRadius={70} label>{chartData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}</Pie><Tooltip /></PieChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* LIST */}
      <h3>Expenses ({filtered.length}) - Total ₹{total}</h3>
      {filtered.map(ex => (
        <div key={ex._id} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px', border: '1px solid #ddd', borderRadius: '8px', marginBottom: '8px' }}>
          <div><b>{ex.title}</b> <span style={{ background: '#eee', padding: '2px 8px', borderRadius: '10px', fontSize: '12px' }}>{ex.category}</span></div>
          <div><b style={{ color: '#e74c3c', marginRight: '10px' }}>₹{ex.amount}</b><button onClick={() => deleteExpense(ex._id)} style={{ background: 'red', color: 'white', border: 'none', padding: '5px 10px', cursor: 'pointer' }}>X</button></div>
        </div>
      ))}
      {filtered.length === 0 && <p style={{ textAlign: 'center', color: '#888' }}>Expenses levu - MongoDB connect ayyaka add avthayi</p>}
    </div>
  )
}
export default App