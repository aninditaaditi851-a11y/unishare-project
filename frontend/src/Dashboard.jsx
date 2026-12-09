         import React, { useEffect, useState } from 'react';
         
         const API = 'http://localhost:5000/api';
         
         const FALLBACK_IMAGE =
           'https://images.unsplash.com/photo-1518770660439-4636190af475?q=80&w=800';
         const BOOK_IMAGE =
           'https://images.unsplash.com/photo-1532012197267-da84d127e765?q=80&w=800';
         
         const EMPTY_ITEM = {
    title: '',
    category: 'Books',
    course: '',
    condition: 'Good',
    location: '',
    description: '',
    price: 0
};
         
         export default function Dashboard({ user }) {
           const [filter, setFilter] = useState('All');
           const [search, setSearch] = useState('');
           const [items, setItems] = useState([]);
           const [myRequests, setMyRequests] = useState([]);
const [incomingRequests, setIncomingRequests] = useState([]);
const [paymentForms, setPaymentForms] = useState({});
const [loading, setLoading] = useState(true);
           const [showAddModal, setShowAddModal] = useState(false);
           const [selectedItem, setSelectedItem] = useState(null);
           const [borrowDays, setBorrowDays] = useState('7 Days');
           const [newItem, setNewItem] = useState(EMPTY_ITEM);
           const [toast, setToast] = useState('');
           const [busy, setBusy] = useState(false);
         
           // Notification state
           const [notifications, setNotifications] = useState([]);
           const [showNotifications, setShowNotifications] = useState(false);
         
           const userId = Number(user?.id);
         
           const notify = (message) => {
             setToast(message);
             setTimeout(() => setToast(''), 3000);
           };
         
          
const loadData = async () => {
  try {
    const [itemResponse, requestResponse, incomingResponse] =
      await Promise.all([
        fetch(`${API}/items`),
        userId
          ? fetch(`${API}/my-requests/${userId}`)
          : Promise.resolve({ ok: true, json: async () => [] }),
        userId
          ? fetch(`${API}/incoming-requests/${userId}`)
          : Promise.resolve({ ok: true, json: async () => [] })
      ]);

    if (!itemResponse.ok || !requestResponse.ok || !incomingResponse.ok) {
      throw new Error('Could not load dashboard data');
    }

    const itemData = await itemResponse.json();
    const requestData = await requestResponse.json();
    const incomingData = await incomingResponse.json();

    setItems(itemData.map(item => ({
      id: item.id,
      title: item.title || '',
      category: item.category || 'Books',
      course: item.course || '',
      owner: item.owner_name || 'Student',
      ownerId: Number(item.user_id),
      condition: item.condition_status || 'Good',
      location: item.location || 'Campus',
            description: item.description || '',
      price: Number(item.price || 0),
      status: item.status || 'available',
      image: item.image || (
        item.category === 'Books' ? BOOK_IMAGE : FALLBACK_IMAGE
      )
    })));

    setMyRequests(requestData);
    setIncomingRequests(Array.isArray(incomingData) ? incomingData : []);

  } catch (error) {
    console.error(error);
    notify('Could not connect to backend.');
  } finally {
    setLoading(false);
  }
};

         
           const loadNotifications = async () => {
             if (!userId) return;
         
             try {
               const response = await fetch(`${API}/notifications/${userId}`);
               if (!response.ok) return;
         
               const data = await response.json();
               setNotifications(Array.isArray(data) ? data : []);
             } catch (error) {
               console.error('Notification loading error:', error);
             }
           };
         
           const markAsRead = async (notificationId) => {
             try {
               const response = await fetch(
                 `${API}/notifications/read/${notificationId}/${userId}`,
                 { method: 'PUT' }
               );
               if (response.ok) await loadNotifications();
             } catch (error) {
               console.error('Mark notification as read error:', error);
             }
           };
         
           const markAllAsRead = async () => {
             try {
               const response = await fetch(
                 `${API}/notifications/read-all/${userId}`,
                 { method: 'PUT' }
               );
               if (response.ok) await loadNotifications();
             } catch (error) {
               console.error('Mark all notifications as read error:', error);
             }
           };
         
           const unreadCount = notifications.filter(
             notification => Number(notification.is_read) === 0
           ).length;
         
           useEffect(() => {
             loadData();
           }, [userId]);
         
           useEffect(() => {
             loadNotifications();
             const interval = setInterval(loadNotifications, 15000);
             return () => clearInterval(interval);
           }, [userId]);
         
           const requestedItemIds = myRequests.map(
             request => Number(request.item_id)
           );
         
           const filteredItems = items.filter(item => {
             const matchesFilter =
               filter === 'All' ||
               (filter === 'Books' && item.category === 'Books') ||
               (filter === 'Lab Equipment' && item.category === 'Lab Equipment') ||
               (filter === 'My Listings' && item.ownerId === userId) ||
               (filter === 'My Requests' &&
                 requestedItemIds.includes(Number(item.id)));
         
             const query = search.toLowerCase();
             const matchesSearch =
               item.title.toLowerCase().includes(query) ||
               item.course.toLowerCase().includes(query) ||
               item.owner.toLowerCase().includes(query) ||
               item.location.toLowerCase().includes(query);
         
             return matchesFilter && matchesSearch;
           });
         
           const getCount = (tab) => {
             if (tab === 'All') return items.length;
             if (tab === 'Books') {
               return items.filter(i => i.category === 'Books').length;
             }
             if (tab === 'Lab Equipment') {
               return items.filter(i => i.category === 'Lab Equipment').length;
             }
             if (tab === 'My Listings') {
               return items.filter(i => i.ownerId === userId).length;
             }
            if (tab === 'My Requests') return myRequests.length;
if (tab === 'Incoming Requests') return incomingRequests.length;
return 0;
           };
   const handleAcceptRequest = async (requestId) => {
  setBusy(true);

  try {
    const response = await fetch(
      `${API}/requests/${requestId}/accept/${userId}`,
      { method: 'PUT' }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Could not accept request');
    }

    await loadData();
    notify('Request accepted successfully!');
  } catch (error) {
    notify(error.message);
  } finally {
    setBusy(false);
  }
};

const handleRejectRequest = async (requestId) => {
  setBusy(true);

  try {
    const response = await fetch(
      `${API}/requests/${requestId}/reject/${userId}`,
      { method: 'PUT' }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Could not reject request');
    }

    await loadData();
    notify('Request rejected!');
  } catch (error) {
    notify(error.message);
  } finally {
    setBusy(false);
  }
}; 
const handlePayment = async (request) => {
  const form = paymentForms[request.request_id] || {
    method: 'bkash',
    transactionId: ''
  };

  if (form.method !== 'cash' && !form.transactionId.trim()) {
    notify('Please enter Transaction ID.');
    return;
  }

  setBusy(true);

  try {
    const response = await fetch(`${API}/payments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        request_id: request.request_id,
        payer_id: userId,
        payment_method: form.method,
        transaction_id: form.method === 'cash'
          ? null
          : form.transactionId.trim()
      })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Payment failed');
    }

    await loadData();
    notify('Payment submitted successfully!');
  } catch (error) {
    notify(error.message);
  } finally {
    setBusy(false);
  }
};
const handleRequest = async (item) => {
  if (!userId) {
    notify('Please login first.');
    return;
  }

  setBusy(true);

  try {
    const response = await fetch(`${API}/requests`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        item_id: item.id,
        requester_id: userId,
        borrow_days: Number(borrowDays.split(' ')[0])
      })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Request failed');
    }

    setSelectedItem(null);
    await loadData();
    notify('Borrow request sent successfully!');

  } catch (error) {
    notify(error.message);
  } finally {
    setBusy(false);
  }
};
     
          
const handleAddItem = async (e) => {
  e.preventDefault();

  if (!userId) {
    notify('Please login first.');
    return;
  }

  setBusy(true);

  try {
    const image = newItem.category === 'Books' ? BOOK_IMAGE : FALLBACK_IMAGE;

    const response = await fetch(`${API}/items`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        user_id: userId,
        title: newItem.title.trim(),
        category: newItem.category,
        course: newItem.course.trim(),
        condition: newItem.condition,
        location: newItem.location.trim(),
        description: newItem.description.trim(),
        price: Number(newItem.price || 0),
        image
      })
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.error || 'Failed to add item');
    }

    setShowAddModal(false);
    setNewItem(EMPTY_ITEM);
    await loadData();
    setFilter('All');
    notify('Your item has been published!');

  } catch (error) {
    notify(error.message);

  } finally {
    setBusy(false);
  }
};

           
         
           const tabs = ['All', 'Books', 'Lab Equipment', 'My Listings', 'My Requests', 'Incoming Requests'];
         
           return (
             <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 text-white space-y-8">
               {toast && (
                 <div className="fixed bottom-6 right-6 z-[150] bg-slate-900 border border-purple-500/50 rounded-2xl px-6 py-4 shadow-2xl text-sm font-semibold">
                   ✨ {toast}
                 </div>
               )}
         
               {/* HERO */}
               <section className="relative overflow-visible rounded-[30px] border border-purple-400/20 bg-gradient-to-br from-[#211044] via-[#17152e] to-[#0b1120] p-7 md:p-10 shadow-2xl">
                 <div className="absolute -right-16 -top-20 w-72 h-72 rounded-full bg-purple-600/20 blur-3xl pointer-events-none"></div>
                 <div className="absolute -bottom-20 left-1/3 w-64 h-64 rounded-full bg-indigo-600/20 blur-3xl pointer-events-none"></div>
         
                 <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
                   <div>
                     <span className="inline-flex items-center gap-2 bg-purple-500/15 border border-purple-400/30 rounded-full px-4 py-2 text-xs text-purple-200 font-bold tracking-wider uppercase">
                       <span className="w-2 h-2 bg-emerald-400 rounded-full"></span>
                       UniShare Student Portal
                     </span>
         
                     <h1 className="text-3xl md:text-5xl font-black mt-5 tracking-tight">
                       Welcome back,
                       <span className="block bg-gradient-to-r from-purple-300 to-indigo-300 bg-clip-text text-transparent mt-1">
                         {user?.name || 'Student'}!
                       </span>
                     </h1>
         
                     <p className="text-slate-300 mt-4 max-w-lg text-sm md:text-base leading-relaxed">
                       Share resources, borrow what you need, and connect with your campus community.
                     </p>
         
                     <div className="flex flex-wrap gap-3 mt-6">
                       <span className="px-4 py-2 rounded-xl bg-white/10 border border-white/10 text-xs text-slate-200">
                         🎓 {user?.department || 'Student'}
                       </span>
                       <span className="px-4 py-2 rounded-xl bg-white/10 border border-white/10 text-xs text-slate-200">
                         📚 Campus Community
                       </span>
                     </div>
                   </div>
         
                   {/* Notification bell + Share button */}
                   <div className="relative z-20 flex items-center gap-3 self-start md:self-auto">
                     <div className="relative">
                       <button
                         type="button"
                         onClick={() => {
                           setShowNotifications(value => !value);
                           loadNotifications();
                         }}
                         aria-label="Open notifications"
                         className="relative w-14 h-14 rounded-2xl bg-white/10 border border-purple-400/30 hover:bg-purple-600/30 text-2xl transition"
                       >
                         🔔
                         {unreadCount > 0 && (
                           <span className="absolute -top-2 -right-2 min-w-6 h-6 px-1 rounded-full bg-red-500 text-white text-xs font-black flex items-center justify-center border-2 border-[#211044]">
                             {unreadCount > 99 ? '99+' : unreadCount}
                           </span>
                         )}
                       </button>
         
                       {showNotifications && (
                         <div className="absolute right-0 top-16 z-[120] w-[320px] sm:w-[380px] max-w-[90vw] rounded-2xl bg-slate-900 border border-purple-400/30 shadow-2xl overflow-hidden text-white">
                           <div className="p-4 border-b border-white/10 flex justify-between items-center gap-3">
                             <div>
                               <h3 className="font-bold">Notifications</h3>
                               <p className="text-xs text-slate-400 mt-1">
                                 {unreadCount} unread
                               </p>
                             </div>
                             <button
                               type="button"
                               onClick={markAllAsRead}
                               disabled={unreadCount === 0}
                               className="text-xs text-purple-300 hover:text-white disabled:opacity-40"
                             >
                               Mark all read
                             </button>
                           </div>
         
                           <div className="max-h-80 overflow-y-auto">
                             {notifications.length === 0 ? (
                               <div className="p-8 text-center">
                                 <div className="text-3xl mb-3">🔔</div>
                                 <p className="text-sm text-slate-300">No notifications yet</p>
                                 <p className="text-xs text-slate-500 mt-1">You are all caught up!</p>
                               </div>
                             ) : (
                               notifications.map(notification => (
                                 <button
                                   type="button"
                                   key={notification.id}
                                   onClick={() => {
                                     if (Number(notification.is_read) === 0) {
                                       markAsRead(notification.id);
                                     }
                                   }}
                                   className={`w-full text-left p-4 border-b border-white/5 hover:bg-purple-500/10 transition ${
                                     Number(notification.is_read) === 0 ? 'bg-purple-500/10' : ''
                                   }`}
                                 >
                                   <div className="flex gap-3">
                                     <span className="text-xl">
                                       {notification.type === 'borrow_request'
                                         ? '📩'
                                         : notification.type === 'request_rejected'
                                         ? '❌'
                                         : '🔔'}
                                     </span>
                                     <div className="flex-1 min-w-0">
                                       <div className="flex justify-between gap-2">
                                         <p className="text-sm font-bold">{notification.title}</p>
                                         {Number(notification.is_read) === 0 && (
                                           <span className="w-2 h-2 rounded-full bg-purple-400 shrink-0 mt-1"></span>
                                         )}
                                       </div>
                                       <p className="text-xs text-slate-300 mt-1 leading-relaxed">
                                         {notification.message}
                                       </p>
                                       <p className="text-[10px] text-slate-500 mt-2">
                                         {notification.created_at
                                           ? new Date(notification.created_at).toLocaleString()
                                           : ''}
                                       </p>
                                     </div>
                                   </div>
                                 </button>
                               ))
                             )}
                           </div>
         
                           <button
                             type="button"
                             onClick={() => setShowNotifications(false)}
                             className="w-full p-3 text-xs font-bold text-purple-300 hover:bg-white/5"
                           >
                             Close
                           </button>
                         </div>
                       )}
                     </div>
         
                     <button
                       type="button"
                       onClick={() => setShowAddModal(true)}
                       className="shrink-0 px-7 py-4 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 font-bold text-sm shadow-xl shadow-purple-900/40 transition hover:-translate-y-1"
                     >
                       + Share New Item
                     </button>
                   </div>
                 </div>
               </section>
         
               {/* STAT CARDS */}
               <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                 {[
                   { label: 'Total Items', value: items.length, icon: '📦' },
                   { label: 'Books', value: getCount('Books'), icon: '📚' },
                   { label: 'Lab Equipment', value: getCount('Lab Equipment'), icon: '🔬' },
                   { label: 'My Requests', value: myRequests.length, icon: '📩' }
                 ].map(stat => (
                   <div key={stat.label} className="rounded-2xl border border-white/10 bg-slate-900/70 p-5 hover:border-purple-500/40 transition">
                     <div className="flex justify-between items-center">
                       <span className="text-xs text-slate-400">{stat.label}</span>
                       <span className="text-xl">{stat.icon}</span>
                     </div>
                     <p className="text-3xl font-black mt-3">{stat.value}</p>
                   </div>
                 ))}
               </section>
         
               {/* FILTER AND SEARCH */}
               <section className="space-y-5">
                 <div className="flex flex-col lg:flex-row justify-between gap-4">
                   <div className="flex gap-2 overflow-x-auto pb-2">
                     {tabs.map(tab => (
                       <button
                         type="button"
                         key={tab}
                         onClick={() => setFilter(tab)}
                         className={`px-4 py-3 rounded-xl text-xs font-bold whitespace-nowrap transition border ${
                           filter === tab
                             ? 'bg-purple-600 border-purple-400 text-white shadow-lg shadow-purple-900/30'
                             : 'bg-slate-900 border-white/10 text-slate-400 hover:text-white hover:border-purple-500/40'
                         }`}
                       >
                         {tab} <span className="ml-1 opacity-70">{getCount(tab)}</span>
                       </button>
                     ))}
                   </div>
         
                   <div className="relative w-full lg:w-80 shrink-0">
                     <span className="absolute left-4 top-3.5 text-slate-400">⌕</span>
                     <input
                       value={search}
                       onChange={e => setSearch(e.target.value)}
                       placeholder="Search books, equipment..."
                       className="w-full rounded-xl bg-slate-900 border border-white/10 pl-11 pr-4 py-3 text-sm outline-none focus:border-purple-500"
                     />
                   </div>
                 </div>
         
                 <div className="flex justify-between items-center">
                   <div>
                     <h2 className="text-xl md:text-2xl font-extrabold">{filter}</h2>
                     <p className="text-xs text-slate-500 mt-1">Explore resources shared by students</p>
                   </div>
                   <span className="text-xs text-purple-300 font-semibold">
                     {filteredItems.length} Items Found
                   </span>
                 </div>
               </section>
         
{/* INCOMING REQUESTS */}
{filter === 'Incoming Requests' && (
  <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
    {incomingRequests.length === 0 ? (
      <div className="col-span-full rounded-3xl bg-slate-900 border border-white/10 p-12 text-center">
        <div className="text-4xl mb-3">📩</div>
        <h3 className="text-lg font-bold">No Incoming Requests</h3>
        <p className="text-sm text-slate-400 mt-2">
          Borrow requests from students will appear here.
        </p>
      </div>
    ) : (
      incomingRequests.map(request => (
        <div key={request.request_id} className="rounded-2xl bg-slate-900 border border-purple-400/20 p-5">
          <h3 className="font-bold text-lg">
            {request.item_title}
          </h3>
          <p className="text-sm text-slate-300 mt-2">
            Requested by: {request.requester_name}
          </p>
          <p className="text-xs text-slate-400 mt-1">
            {request.requester_department}
          </p>
          <p className="text-sm mt-3">
            Status: {request.request_status}
          </p>

          {request.request_status === 'pending' && (
            <div className="flex gap-3 mt-4">
              <button
                type="button"
                disabled={busy}
                onClick={() => handleAcceptRequest(request.request_id)}
                className="flex-1 py-3 rounded-xl bg-emerald-600 font-bold text-sm disabled:opacity-50"
              >
                Accept
              </button>
              <button
                type="button"
                disabled={busy}
                onClick={() => handleRejectRequest(request.request_id)}
                className="flex-1 py-3 rounded-xl bg-red-600 font-bold text-sm disabled:opacity-50"
              >
                Reject
              </button>
            </div>
          )}
        </div>
      ))
    )}
  </section>
)}

               {/* ITEMS */}
               {loading ? (

                 <div className="rounded-3xl bg-slate-900 border border-white/10 p-16 text-center text-slate-300">
                   Loading UniShare resources...
                 </div>
               ) : filteredItems.length === 0 ? (
                 <div className="rounded-3xl bg-slate-900 border border-white/10 p-16 text-center">
                   <div className="text-5xl mb-4">📂</div>
                   <h3 className="text-xl font-bold">No items found</h3>
                   <p className="text-sm text-slate-400 mt-2">
                     Try another category or share a new resource.
                   </p>
                   <button
                     type="button"
                     onClick={() => { setFilter('All'); setSearch(''); }}
                     className="mt-5 px-5 py-3 rounded-xl bg-purple-600 text-white text-sm font-bold"
                   >
                     Browse All Items
                   </button>
                 </div>
               ) : (
                 <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
                   {filteredItems.map(item => {
                     const isMine = item.ownerId === userId;
                     const request = myRequests.find(
                       r => Number(r.item_id) === Number(item.id)
                     );
         
                     return (
                       <article key={item.id} className="group overflow-hidden rounded-3xl bg-slate-900/80 border border-white/10 hover:border-purple-500/50 shadow-xl transition-all duration-300 hover:-translate-y-1">
                         <div
                           className="relative h-52 overflow-hidden cursor-pointer"
                           onClick={() => setSelectedItem(item)}
                         >
                           <img
                             src={item.image}
                             alt={item.title}
                             onError={e => {
                               e.currentTarget.onerror = null;
                               e.currentTarget.src = FALLBACK_IMAGE;
                             }}
                             className="w-full h-full object-cover group-hover:scale-110 transition duration-700"
                           />
                           <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-transparent to-transparent"></div>
                           <span className="absolute top-4 left-4 bg-purple-600/90 px-3 py-1.5 rounded-lg text-xs font-bold">
                             {item.category}
                           </span>
                           <span className="absolute top-4 right-4 bg-emerald-500/15 border border-emerald-400/30 text-emerald-300 px-3 py-1.5 rounded-lg text-xs font-bold">
                             ● {item.status}
                           </span>
                           <span className="absolute bottom-4 left-4 text-xs text-white bg-black/50 backdrop-blur-md px-3 py-2 rounded-lg">
                             📍 {item.location}
                           </span>
                         </div>
         
                         <div className="p-5">
                           <div className="flex items-center justify-between gap-2">
                             <span className="text-xs text-purple-300 font-semibold">{item.course || 'General'}</span>
                             <span className="text-xs text-amber-300">★ {item.condition}</span>
                           </div>
         
                           <h3
                             onClick={() => setSelectedItem(item)}
                             className="text-lg font-bold mt-3 min-h-14 leading-snug cursor-pointer hover:text-purple-300 transition"
                           >
                             {item.title}
                           </h3>
         {filter === 'My Requests' && request && request.request_status === 'accepted' && (
  <div className="mt-4 p-4 rounded-xl bg-purple-500/10 border border-purple-400/20">
    <p className="font-bold text-sm text-purple-300 mb-2">
      Payment
    </p>

    <p className="text-sm text-emerald-300 mb-3">
      Amount: ৳{Number(request.price || 0).toFixed(2)}
    </p>

    {Number(request.price || 0) === 0 ? (
      <p className="text-sm text-emerald-300">Free — No payment required.</p>
    ) : request.payment_status ? (
      <p className="text-sm text-amber-300">
        Payment Status: {request.payment_status}
      </p>
    ) : (
      <div className="space-y-3">
        <select
          value={(paymentForms[request.request_id] || {}).method || 'bkash'}
          onChange={e => setPaymentForms(prev => ({
            ...prev,
            [request.request_id]: {
              ...(prev[request.request_id] || { method: 'bkash', transactionId: '' }),
              method: e.target.value
            }
          }))}
          className="w-full p-3 rounded-lg bg-slate-800 border border-white/10 text-sm"
        >
          <option value="bkash">bKash</option>
          <option value="nagad">Nagad</option>
          <option value="cash">Cash on Pickup</option>
        </select>

        {(paymentForms[request.request_id]?.method || 'bkash') !== 'cash' && (
          <input
            type="text"
            placeholder="Enter Transaction ID"
            value={paymentForms[request.request_id]?.transactionId || ''}
            onChange={e => setPaymentForms(prev => ({
              ...prev,
              [request.request_id]: {
                ...(prev[request.request_id] || { method: 'bkash', transactionId: '' }),
                transactionId: e.target.value
              }
            }))}
            className="w-full p-3 rounded-lg bg-slate-800 border border-white/10 text-sm"
          />
        )}

        <button
          type="button"
          disabled={busy}
          onClick={() => handlePayment(request)}
          className="w-full py-3 rounded-lg bg-purple-600 hover:bg-purple-500 text-sm font-bold disabled:opacity-50"
        >
          Submit Payment
        </button>
      </div>
    )}
  </div>
)}

                           <div className="border-t border-white/10 mt-4 pt-4 flex items-center justify-between gap-2">
                             <div className="flex items-center gap-2 min-w-0">
                               <div className="w-9 h-9 shrink-0 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 flex items-center justify-center font-bold">
                                 {item.owner.charAt(0).toUpperCase()}
                               </div>
                               <div className="min-w-0">
                                 <p className="text-xs text-slate-400">Shared by</p>
                                 <p className="text-sm font-semibold truncate">{isMine ? 'You' : item.owner}</p>
                               </div>
                             </div>
         
                             {isMine ? (
                               <button type="button" disabled={busy} onClick={() => handleDeleteItem(item)} className="px-4 py-2 rounded-xl text-xs font-bold bg-red-500/10 border border-red-500/30 text-red-300 hover:bg-red-500/20 disabled:opacity-50">
                                 Delete
                               </button>
                             ) : request ? (
                               <button type="button" disabled={busy} onClick={() => handleCancelRequest(request.request_id)} className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 disabled:opacity-50">
                                 Requested
                               </button>
                             ) : (
                               <button type="button" onClick={() => setSelectedItem(item)} className="px-4 py-2 rounded-xl text-xs font-bold bg-purple-600 hover:bg-purple-500 transition">
                                 View Item
                               </button>
                             )}
                           </div>
                         </div>
                       </article>
                     );
                   })}
                 </div>
               )}
         
               {/* ITEM DETAILS MODAL */}
               {selectedItem && (
                 <div onClick={() => setSelectedItem(null)} className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
                   <div onClick={e => e.stopPropagation()} className="w-full max-w-lg bg-slate-900 border border-purple-400/20 rounded-3xl overflow-hidden shadow-2xl">
                     <div className="relative h-56">
                       <img
                         src={selectedItem.image}
                         alt={selectedItem.title}
                         className="w-full h-full object-cover"
                         onError={e => { e.currentTarget.onerror = null; e.currentTarget.src = FALLBACK_IMAGE; }}
                       />
                       <div className="absolute inset-0 bg-gradient-to-t from-slate-950 to-transparent"></div>
                       <button type="button" onClick={() => setSelectedItem(null)} className="absolute top-4 right-4 w-9 h-9 rounded-full bg-black/70 text-white">✕</button>
                       <h2 className="absolute bottom-5 left-6 right-6 text-2xl font-black">{selectedItem.title}</h2>
                     </div>
         
                     <div className="p-6 space-y-5">
                       <div className="flex gap-2 flex-wrap">
                         <span className="px-3 py-2 bg-purple-500/15 rounded-lg text-xs text-purple-300">{selectedItem.category}</span>
                         <span className="px-3 py-2 bg-slate-800 rounded-lg text-xs">{selectedItem.course || 'General'}</span>
                         <span className="px-3 py-2 bg-slate-800 rounded-lg text-xs text-amber-300">{selectedItem.condition}</span>
                       </div>
         
                       <div>
                         <p className="text-xs text-slate-400 mb-2">Description</p>
                         <p className="text-sm text-slate-200 leading-relaxed">{selectedItem.description || 'No description provided.'}</p>
                       </div>
         
<div className="bg-purple-500/10 border border-purple-400/20 rounded-xl p-4">
  <p className="text-xs text-slate-400 font-bold">BORROWING FEE</p>
  <p className="text-xl font-black text-emerald-300 mt-2">
    {Number(selectedItem.price || 0) === 0
      ? 'FREE'
      : `৳${Number(selectedItem.price).toFixed(2)}`}
  </p>
</div>

                       <div className="bg-slate-800/70 rounded-2xl p-4 space-y-2">
                         <p className="text-sm">👤 {selectedItem.owner}</p>
                         <p className="text-sm">📍 {selectedItem.location}</p>
                       </div>
         
                       {selectedItem.ownerId !== userId && (
                         <>
                           <div>
                             <label className="text-xs text-slate-400 font-bold">SELECT BORROW DURATION</label>
                             <div className="grid grid-cols-3 gap-2 mt-3">
                               {['3 Days', '7 Days', '14 Days'].map(day => (
                                 <button type="button" key={day} onClick={() => setBorrowDays(day)} className={`py-3 rounded-xl text-xs font-bold border transition ${borrowDays === day ? 'bg-purple-600 border-purple-400' : 'bg-slate-800 border-white/10 text-slate-400'}`}>
                                   {day}
                                 </button>
                               ))}
                             </div>
                           </div>
         
                           {requestedItemIds.includes(Number(selectedItem.id)) ? (
                             <p className="text-center text-sm text-emerald-300">✓ You have already requested this item.</p>
                           ) : (
                             <button type="button" disabled={busy} onClick={() => handleRequest(selectedItem)} className="w-full py-4 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 font-bold shadow-lg shadow-purple-900/30 disabled:opacity-50">
                               {busy ? 'Please wait...' : 'Confirm Borrow Request'}
                             </button>
                           )}
                         </>
                       )}
         
                       {selectedItem.ownerId === userId && (
                         <button type="button" disabled={busy} onClick={() => handleDeleteItem(selectedItem)} className="w-full py-3 rounded-xl bg-red-500/15 border border-red-500/30 text-red-300 font-bold">
                           Delete My Item
                         </button>
                       )}
                     </div>
                   </div>
                 </div>
               )}
         
               {/* ADD ITEM MODAL */}
               {showAddModal && (
                 <div onClick={() => setShowAddModal(false)} className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4">
                   <div onClick={e => e.stopPropagation()} className="w-full max-w-xl bg-slate-900 border border-purple-400/20 rounded-3xl shadow-2xl overflow-y-auto max-h-[90vh]">
                     <div className="p-6 border-b border-white/10 flex justify-between items-center">
                       <div>
                         <h2 className="text-2xl font-black">Share New Item</h2>
                         <p className="text-xs text-slate-400 mt-1">Help another student by sharing your resources.</p>
                       </div>
                       <button type="button" onClick={() => setShowAddModal(false)} className="w-9 h-9 rounded-full bg-slate-800 text-slate-300">✕</button>
                     </div>
         
                     <form onSubmit={handleAddItem} className="p-6 space-y-4">
                       <div>
                         <label className="block text-xs text-slate-300 font-bold mb-2">ITEM TITLE *</label>
                         <input required value={newItem.title} onChange={e => setNewItem({ ...newItem, title: e.target.value })} placeholder="Enter item name" className="w-full bg-slate-800 border border-white/10 rounded-xl p-3 text-sm outline-none focus:border-purple-500" />
                       </div>
         
                       <div className="grid grid-cols-2 gap-3">
                         <div>
                           <label className="block text-xs text-slate-300 font-bold mb-2">CATEGORY</label>
                           <select value={newItem.category} onChange={e => setNewItem({ ...newItem, category: e.target.value })} className="w-full bg-slate-800 border border-white/10 rounded-xl p-3 text-sm">
                             <option value="Books">Books</option>
                             <option value="Lab Equipment">Lab Equipment</option>
                           </select>
                         </div>
                         <div>
                           <label className="block text-xs text-slate-300 font-bold mb-2">COURSE *</label>
                           <input required value={newItem.course} onChange={e => setNewItem({ ...newItem, course: e.target.value })} placeholder="CSE 2201" className="w-full bg-slate-800 border border-white/10 rounded-xl p-3 text-sm outline-none focus:border-purple-500" />
                         </div>
                       </div>
         
                       <div className="grid grid-cols-2 gap-3">
                         <div>
                           <label className="block text-xs text-slate-300 font-bold mb-2">CONDITION</label>
                           <select value={newItem.condition} onChange={e => setNewItem({ ...newItem, condition: e.target.value })} className="w-full bg-slate-800 border border-white/10 rounded-xl p-3 text-sm">
                             <option>New</option>
                             <option>Like New</option>
                             <option>Good</option>
                             <option>Fair</option>
                           </select>
                         </div>
                         <div>
                           <label className="block text-xs text-slate-300 font-bold mb-2">PICKUP LOCATION</label>
                           <input value={newItem.location} onChange={e => setNewItem({ ...newItem, location: e.target.value })} placeholder="Central Library" className="w-full bg-slate-800 border border-white/10 rounded-xl p-3 text-sm outline-none focus:border-purple-500" />
                         </div>
                       </div>
                     <div>
  <label className="block text-xs text-slate-300 font-bold mb-2">
    BORROWING FEE (৳)
  </label>
  <input
    type="number"
    min="0"
    value={newItem.price}
    onChange={e => setNewItem({ ...newItem, price: e.target.value })}
    placeholder="0 = Free, e.g. 100 = Paid"
    className="w-full bg-slate-800 border border-white/10 rounded-xl p-3 text-sm outline-none focus:border-purple-500"
  />
 </div>

<div>
  <label className="block text-xs text-slate-300 font-bold mb-2">
    DESCRIPTION
  </label>
  <textarea
    rows="4"
    value={newItem.description}
    onChange={e => setNewItem({ ...newItem, description: e.target.value })}
    placeholder="Describe your item..."
    className="w-full bg-slate-800 border border-white/10 rounded-xl p-3 text-sm outline-none focus:border-purple-500"
  />
</div>

<button
  type="submit"
  disabled={busy}
  className="w-full py-4 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 font-bold shadow-lg shadow-purple-900/30 disabled:opacity-50"
>
  {busy ? 'Publishing...' : 'Publish Item'}
</button>
                     </form>
                   </div>
                 </div>
               )}
             </div>
           );
         }
                          