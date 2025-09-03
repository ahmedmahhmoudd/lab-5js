const tabs = ['1) Weather','2) GitHub User','3) Posts & Comments','4) Sequential vs Parallel'];

// Define missing DOM elements and helper functions
const fetchAsyncBtn = document.getElementById('fetchAsyncBtn');
const postLimit = document.getElementById('postLimit');
const asyncOut = document.getElementById('asyncOut');

// Dummy implementation for renderPostsWithComments
function renderPostsWithComments(where, results) {
	where.innerHTML = results.map(r => `
		<div class="post">
			<div><strong>${r.post.title}</strong></div>
			<div>${r.post.body}</div>
			<div class="muted">Comments: ${r.comments.length}</div>
		</div>
	`).join('');
}

// Dummy debug function
function dbg(...args) {
	console.log(...args);
}

fetchAsyncBtn.onclick = async ()=>{
const limit = Number(postLimit.value||5);
asyncOut.innerHTML = '<span class="muted">Loading (async/await)…</span>';
try{
const postsRes = await fetch(`https://jsonplaceholder.typicode.com/posts?_limit=${limit}`);
if(!postsRes.ok) throw new Error('Posts fetch failed: '+postsRes.status);
const posts = await postsRes.json();
const results = [];
for(const p of posts){
const cRes = await fetch(`https://jsonplaceholder.typicode.com/comments?postId=${p.id}`);
if(!cRes.ok) throw new Error('Comments fetch failed');
const cs = await cRes.json(); results.push({post:p,comments:cs});
}
renderPostsWithComments(asyncOut, results);
}catch(err){ dbg('Async error', err); asyncOut.innerHTML = `<div style=\"color:#fecaca\">Error: ${err.message}</div>`; }
};


/* ---------------- Sequential vs Parallel ---------------- */
const spUserId = document.getElementById('spUserId');
const seqBtn = document.getElementById('seqBtn');
const parBtn = document.getElementById('parBtn');
const spOut = document.getElementById('spOut');


function renderUserAndPosts(where,user,posts,ms,mode){
where.innerHTML = `
<div class=\"muted\">Mode: <strong>${mode}</strong> · Took ~${ms} ms</div>
<div class=\"post\">
<div style=\"font-weight:700\">${user.name} (@${user.username})</div>
<div class=\"muted\">${user.email} · ${user.address.city}</div>
</div>
<div style=\"margin-top:10px\">${posts.map(p=>`<div class=\\"post\\"><div class=\\"muted\\">Post #${p.id}</div><div style=\\"font-weight:700\\">${p.title}</div><div class=\\"muted\\">${p.body}</div></div>`).join('')}</div>
`;
}


seqBtn.onclick = async ()=>{
const id = Number(spUserId.value||1);
spOut.innerHTML = '<span class="muted">Running sequential…</span>';
const t0 = performance.now();
try{
const uRes = await fetch(`https://jsonplaceholder.typicode.com/users/${id}`);
if(!uRes.ok) throw new Error('User fetch failed: '+uRes.status);
const user = await uRes.json();
const pRes = await fetch(`https://jsonplaceholder.typicode.com/posts?userId=${id}`);
if(!pRes.ok) throw new Error('Posts fetch failed: '+pRes.status);
const posts = await pRes.json();
const ms = Math.round(performance.now()-t0);
renderUserAndPosts(spOut,user,posts,ms,'Sequential');
}catch(err){ dbg('Sequential error', err); spOut.innerHTML = `<div style=\"color:#fecaca\">Error: ${err.message}</div>`; }
};


parBtn.onclick = async ()=>{
const id = Number(spUserId.value||1);
spOut.innerHTML = '<span class="muted">Running parallel…</span>';
const t0 = performance.now();
try{
const [uRes,pRes] = await Promise.all([fetch(`https://jsonplaceholder.typicode.com/users/${id}`), fetch(`https://jsonplaceholder.typicode.com/posts?userId=${id}`)]);
if(!uRes.ok || !pRes.ok) throw new Error('One of the requests failed');
const [user,posts] = await Promise.all([uRes.json(), pRes.json()]);
const ms = Math.round(performance.now()-t0);
renderUserAndPosts(spOut,user,posts,ms,'Parallel (Promise.all)');
}catch(err){ dbg('Parallel error', err); spOut.innerHTML = `<div style=\"color:#fecaca\">Error: ${err.message}</div>`; }
};