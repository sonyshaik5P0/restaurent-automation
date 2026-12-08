import {useEffect,useState} from 'react'
import {menu as demoMenu} from './menu'
const API=(import.meta.env.VITE_API_URL||'http://localhost:4000').replace(/\/$/,'')
type Item={id:string;name:string;category:string;price:number;description:string;image_url?:string;image?:string}
type Order={id:string;order_number:string;table_number:number;customer_name:string;total_amount:number;status:string;prep_minutes?:number;order_items?:{item_name:string;quantity:number}[]}
const money=(n:number)=>`₹${Number(n).toFixed(0)}`
export default function App(){
 const [items,setItems]=useState<Item[]>(demoMenu as unknown as Item[])
 const [table,setTable]=useState(new URLSearchParams(location.search).get('table')||'1')
 const [cart,setCart]=useState<Record<string,number>>({})
 const [name,setName]=useState('Guest'),[notes,setNotes]=useState(''),[notice,setNotice]=useState('')
 const [staff,setStaff]=useState(false),[pin,setPin]=useState(''),[orders,setOrders]=useState<Order[]>([])
 const [busy,setBusy]=useState(false)
 const total=items.reduce((s,x)=>s+(cart[x.id]||0)*x.price,0)
 useEffect(()=>{fetch(`${API}/api/menu`).then(r=>r.ok?r.json():null).then(d=>{if(d?.length)setItems(d)}).catch(()=>{})},[])
 async function submit(){
  const chosen=items.filter(x=>cart[x.id]>0)
  if(!chosen.length){setNotice('Please add food items first.');return}
  setBusy(true);setNotice('')
  try{
   const r=await fetch(`${API}/api/orders`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({tableNumber:Number(table),customerName:name,notes,items:chosen.map(x=>({id:x.id,quantity:cart[x.id]}))})})
   const d=await r.json();if(!r.ok)throw new Error(d.error||'Order failed')
   setNotice(`Order sent! Your order number is ${d.orderNumber}. Please wait for the manager to confirm it.`);setCart({});setNotes('')
  }catch(e){setNotice(e instanceof Error?e.message:'Could not place order.')}
  setBusy(false)
 }
 async function loadOrders(){
  const r=await fetch(`${API}/api/staff/orders`,{headers:{'x-staff-pin':pin}})
  const d=await r.json();if(!r.ok)throw new Error(d.error||'Could not load orders');setOrders(d);setStaff(true)
 }
 async function updateOrder(id:string,status:string,prepMinutes?:number,paymentMethod?:string){
  const r=await fetch(`${API}/api/staff/orders/${id}`,{method:'PATCH',headers:{'Content-Type':'application/json','x-staff-pin':pin},body:JSON.stringify({status,prepMinutes,paymentMethod})})
  const d=await r.json();if(!r.ok){alert(d.error||'Update failed');return} await loadOrders()
 }
 return <main>
  <header><div className="brand">🍽️ <span>YOUR RESTAURANT<small>DINE-IN ORDERING</small></span></div><button className="outline" onClick={()=>{setStaff(!staff);setNotice('')}}>{staff?'Customer Menu':'Staff Login'}</button></header>
  {!staff?<><section className="hero"><p className="eyebrow">FRESHLY PREPARED FOR YOU</p><h1>Good food.<br/><i>Great moments.</i></h1><p>Choose your favourites and order right from your table.</p><label className="table">Table number <input type="number" min="1" value={table} onChange={e=>setTable(e.target.value)}/></label></section>
  <section className="menu"><div className="section-title"><div><p className="eyebrow">OUR MENU</p><h2>Choose your food</h2></div><b>{money(total)}</b></div><div className="grid">{items.map(x=><article className="card" key={x.id}><img src={x.image_url||x.image||''} alt={x.name}/><div className="pad"><small>{x.category}</small><h3>{x.name}</h3><p>{x.description}</p><div className="bottom"><b>{money(x.price)}</b><div className="qty"><button onClick={()=>setCart(c=>({...c,[x.id]:Math.max(0,(c[x.id]||0)-1)}))}>−</button><b>{cart[x.id]||0}</b><button onClick={()=>setCart(c=>({...c,[x.id]:(c[x.id]||0)+1}))}>+</button></div></div></div></article>)}</div></section>
  <section className="checkout"><h2>Place your order</h2><label>Your name<input value={name} onChange={e=>setName(e.target.value)} placeholder="Name (optional)"/></label><label>Special instructions<textarea value={notes} onChange={e=>setNotes(e.target.value)} placeholder="Less spicy, no onions..."/></label><div className="total"><span>Order total</span><b>{money(total)}</b></div><button className="primary" disabled={busy||total===0} onClick={()=>void submit()}>{busy?'Sending...':'Send order to manager'}</button>{notice&&<p className="notice">{notice}</p>}</section></>:<section className="staff"><p className="eyebrow">RESTAURANT OPERATIONS</p><h1>Manager / Kitchen board</h1>{!pin||!orders.length?<div className="login"><p>Enter staff PIN to view orders</p><input type="password" value={pin} onChange={e=>setPin(e.target.value)} placeholder="Staff PIN"/><button className="primary" onClick={()=>loadOrders().catch(e=>alert(e.message))}>Open order board</button></div>:<><button className="outline" onClick={()=>loadOrders().catch(e=>alert(e.message))}>Refresh orders</button><div className="orders">{orders.map(o=><article className="order" key={o.id}><h3>{o.order_number} · Table {o.table_number}</h3><p>{o.customer_name} · {money(o.total_amount)}</p><p>{o.order_items?.map(i=>`${i.quantity} × ${i.item_name}`).join(', ')}</p><b>Status: {o.status}</b>{o.prep_minutes&&<p>Estimated time: {o.prep_minutes} minutes</p>}<div className="actions"><button onClick={()=>updateOrder(o.id,'accepted',15)}>Accept · 15 min</button><button onClick={()=>updateOrder(o.id,'preparing')}>Preparing</button><button onClick={()=>updateOrder(o.id,'ready')}>Ready</button><button onClick={()=>updateOrder(o.id,'served')}>Served</button><button onClick={()=>updateOrder(o.id,'paid',undefined,'cash')}>Mark cash paid</button><button onClick={()=>updateOrder(o.id,'paid',undefined,'upi')}>Mark UPI paid</button></div></article>)}</div></>}</section>}
 <footer>Restaurant Dine-in System · No home delivery</footer>
 </main>
}
