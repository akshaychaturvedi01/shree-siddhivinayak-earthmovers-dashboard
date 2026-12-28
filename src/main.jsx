import React, { useEffect, useMemo, useState } from 'react';import { createRoot } from 'react-dom/client';
import { Menu, X, Phone, MapPin, ArrowUpRight, Truck, HardHat, ShieldCheck, Clock3, ChevronRight, MessageCircle, ClipboardList, LayoutDashboard, LogOut, Plus, Trash2, Image as ImageIcon, CheckCircle2, Wrench, Users, IndianRupee, FileText } from 'lucide-react';
import './style.css';
import earthmoversLogo from './assets/earthmovers-logo.webp';

const API_BASE = import.meta.env.DEV ? 'http://localhost:5001' : '';

const equipmentSeed = [
  {id:1,name:'Ajax Fiori Transit Mixer',category:'Concrete Equipment',desc:'Reliable transit mixer support for ready-mix concrete transportation at construction sites.',image:'https://images.unsplash.com/photo-1580901368919-7738efb0f87e?auto=format&fit=crop&w=1000&q=85',tag:'Concrete work'},
  {id:2,name:'Concrete Pump',category:'Concrete Equipment',desc:'Efficient concrete placement support for slabs, roofs and demanding site requirements.',image:'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1000&q=85',tag:'Roof casting'},
  {id:3,name:'Road Roller',category:'Road Equipment',desc:'Compaction equipment for road construction, surface preparation and infrastructure work.',image:'https://images.unsplash.com/photo-1519003722824-194d4455a60c?auto=format&fit=crop&w=1000&q=85',tag:'Road projects'},
  {id:4,name:'Soil Compactor',category:'Road Equipment',desc:'Soil compaction support for foundations, road beds and site development.',image:'https://images.unsplash.com/photo-1503387762-592deb58ef4e?auto=format&fit=crop&w=1000&q=85',tag:'Ground work'},
  {id:5,name:'Centering Plates',category:'Construction Accessories',desc:'Centering plates for shuttering and concrete construction requirements.',image:'https://images.unsplash.com/photo-1517581177682-a085bb7ffb15?auto=format&fit=crop&w=1000&q=85',tag:'Shuttering'},
];
const mixerFleetSeed = Array.from({length:7},(_,i)=>({id:`MIX-${String(i+1).padStart(2,'0')}`,name:`Transit Mixer ${String(i+1).padStart(2,'0')}`,status:'Available',customer:'',site:'',phone:'',startDate:'',expectedReturn:''}));
const projectsSeed = [
  {id:1,title:'Road development work',place:'Sagar, Madhya Pradesh',desc:'Machinery support for road preparation and compaction.',image:'https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=1100&q=85'},
  {id:2,title:'Concrete site operations',place:'Project gallery',desc:'Concrete equipment support for on-site construction activities.',image:'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1100&q=85'},
  {id:3,title:'Infrastructure and earthwork',place:'Project gallery',desc:'Equipment solutions for earthmoving and infrastructure projects.',image:'https://images.unsplash.com/photo-1519003722824-194d4455a60c?auto=format&fit=crop&w=1100&q=85'},
];
const pages = new Set(['home', 'equipment', 'projects', 'about', 'contact', 'owner', 'dashboard']);
const pageFromHash = () => {
  const page = window.location.hash.replace(/^#\/?/, '');
  return pages.has(page) ? page : 'home';
};
const read = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };

function BookingHistory({ mixerId }) {
  const [open, setOpen] = useState(false);
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const toggle = async () => {
    if (open) {
      setOpen(false);
      return;
    }

    setOpen(true);
    setLoading(true);
    setError('');

    try {
      const response = await fetch(
        API_BASE + '/api/owner/fleet/' + mixerId + '/bookings',
        { credentials: 'include' }
      );

      if (!response.ok) throw new Error('Load failed');

      setRows(await response.json());
    } catch {
      setError('Unable to load booking history. Check your login.');
    } finally {
      setLoading(false);
    }
  };

  return <div style={{gridColumn: '1 / -1', marginTop: 12}}>
    <button type="button" className="text-link" onClick={toggle}>
      {open ? 'Hide booking history' : 'View booking history'}
    </button>
    {open && <div>
      {loading && <p>Loading bookings...</p>}
      {error && <p role="alert">{error}</p>}
      {!loading && !error && rows.length === 0 &&
        <p>No bookings recorded yet.</p>}
      {!loading && !error && rows.map(row =>
        <article key={row.id} style={{
          padding: 12,
          marginTop: 8,
          background: '#f3f4f2'
        }}>
          <b>{row.customer || 'Customer not recorded'}</b>
          <p>Site · {row.site || 'Not recorded'}</p>
          <p>Phone · {row.phone || 'Not recorded'}</p>
          <p>Start · {row.start_date || 'Not recorded'}</p>
          <p>Expected return · {row.expected_return || 'Not recorded'}</p>
          <p>Status · {row.completed_at ? 'Completed' : 'Active'}</p>
        </article>
      )}
    </div>}
  </div>;
}

function App(){
 const [page,setPage]=useState(pageFromHash),[mobile,setMobile]=useState(false),[equipment,setEquipment]=useState(equipmentSeed),[projects,setProjects]=useState(projectsSeed),[enquiries,setEnquiries]=useState(()=>read('sse_enquiries',[])),[mixers,setMixers]=useState(()=>read('sse_mixers',mixerFleetSeed)),[logged,setLogged]=useState(false),[loginError,setLoginError]=useState(''),[filter,setFilter]=useState('All');
 const [form,setForm]=useState({name:'',phone:'',equipment:'',location:'',message:''});
 const [newItem,setNewItem]=useState({name:'',category:'',desc:'',image:'',tag:''});
 const [projectItem,setProjectItem]=useState({title:'',place:'',desc:'',image:''});
 const [notice,setNotice]=useState('');
 const [shareLink,setShareLink]=useState('');
 const [catalogueOffline,setCatalogueOffline]=useState(false),[galleryOffline,setGalleryOffline]=useState(false);
 const categories=['All',...new Set(equipment.map(x=>x.category))];
 const shown=useMemo(()=>filter==='All'?equipment:equipment.filter(x=>x.category===filter),[equipment,filter]);
 const go=(p)=>{
   if (!pages.has(p)) return;
   if (window.location.hash !== '#/' + p) window.location.hash = '/' + p;
   setPage(p); setMobile(false); window.scrollTo({top:0,behavior:'smooth'});
 };
 useEffect(() => {
   const syncPage = () => { setPage(pageFromHash()); setMobile(false); window.scrollTo(0,0); };
   window.addEventListener('hashchange', syncPage);
   return () => window.removeEventListener('hashchange', syncPage);
 }, []);
 useEffect(() => {
   let active = true;
   fetch(API_BASE + '/api/auth/me', { credentials: 'include' })
     .then(async response => {
       if (response.ok && (await response.json()).authenticated && active) setLogged(true);
     }).catch(() => {});
   return () => { active = false; };
 }, []);
 const save=(key,value)=>localStorage.setItem(key,JSON.stringify(value));
const submitEnquiry = async (e) => {
  e.preventDefault();

  try {
    const response = await fetch(
      API_BASE + '/api/enquiries',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(form)
      }
    );

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error);
    }

    setNotice('Your enquiry has been submitted successfully.');

    setForm({
      name: '',
      phone: '',
      equipment: '',
      location: '',
      message: ''
    });
  } catch (error) {
    setNotice('Unable to submit enquiry. Please try again.');
  }
}; 
const login = async (e) => {
  e.preventDefault();

  const data = new FormData(e.currentTarget);

  try {
    const response = await fetch(
      API_BASE + '/api/auth/login',
      {
        method: 'POST',
        credentials: 'include',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          username: data.get('username'),
          password: data.get('password')
        })
      }
    );

    if (!response.ok) {
      setLoginError(response.status === 401
        ? 'Invalid username or password.'
        : response.status === 429
          ? 'Too many attempts. Please try again later.'
          : 'Login service unavailable. Check the backend and try again.');
      return;
    }

    const enquiryResponse = await fetch(
      API_BASE + '/api/owner/enquiries',
      { credentials: 'include' }
    );

    if (!enquiryResponse.ok) {
      setLoginError('Could not load enquiries. Please try again.');
      return;
    }

    const rows = await enquiryResponse.json();

    setEnquiries(rows.map(row => ({
      id: row.id,
      name: row.customer_name,
      phone: row.phone,
      equipment: row.equipment,
      location: row.location,
      message: row.message,
        projectType: row.project_type,
        startDate: row.start_date ? String(row.start_date).slice(0, 10) : '',
        duration: row.duration,
        quantity: row.quantity,
      date: new Date(row.created_at).toLocaleDateString('en-IN'),
      status: row.status
    })));

    setLoginError('');
    setLogged(true);
    go('dashboard');
  } catch {
    setLoginError('Cannot connect to the backend.');
  }
};
const logout = async () => {
  try {
    const response = await fetch(
      API_BASE + '/api/auth/logout',
      {
        method: 'POST',
        credentials: 'include'
      }
    );

    if (!response.ok) throw new Error('Logout failed');

    setLogged(false);
    setEnquiries([]);
    go('home');
  } catch {
    alert('Unable to sign out. Please try again.');
  }
};

const normalizeEquipment = item => ({
  ...item,
  desc: item.desc || '',
  tag: item.tag || '',
  image: item.image ||
    equipmentSeed.find(seed => seed.name === item.name)?.image ||
    'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=1000&q=85'
});

const addEquipment = async e => {
  e.preventDefault();

  try {
    const response = await fetch(
      API_BASE + '/api/equipment',
      {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newItem)
      }
    );

    if (!response.ok) throw new Error('Save failed');

    const item = normalizeEquipment(await response.json());

    setEquipment(items => [...items, item]);
    setNewItem({
      name: '', category: '', desc: '', image: '', tag: ''
    });
  } catch {
    alert('Could not add equipment. Check your login.');
  }
};

const deleteEquipment = async id => {
  if (!window.confirm('Delete this equipment listing?')) return;

  try {
    const response = await fetch(
      API_BASE + '/api/equipment/' + id,
      { method: 'DELETE', credentials: 'include' }
    );

    if (!response.ok) throw new Error('Delete failed');

    setEquipment(items => items.filter(item => item.id !== id));
  } catch {
    alert('Could not delete equipment. Check your login.');
  }
};

 
const selectProjectPhoto = async e => {
  const file = e.target.files?.[0];
  if (!file) return;
  if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type) || file.size > 20 * 1024 * 1024) {
    alert('Choose a JPEG, PNG or WebP photo under 20 MB.');
    e.target.value = '';
    return;
  }
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    const canvas = document.createElement('canvas');
    let scale = Math.min(1, 1400 / Math.max(image.width, image.height));
    let result = '';
    for (let attempt = 0; attempt < 6; attempt++) {
      canvas.width = Math.max(1, Math.round(image.width * scale));
      canvas.height = Math.max(1, Math.round(image.height * scale));
      const ctx = canvas.getContext('2d');
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      result = canvas.toDataURL('image/jpeg', 0.82);
      if (result.length <= 1400000) break;
      scale *= 0.75;
    }
    if (result.length > 1400000) throw new Error('Photo too large');
    setProjectItem(item => ({ ...item, image: result }));
  } catch {
    alert('Could not read this photo. Try a JPEG or PNG.');
  } finally {
    URL.revokeObjectURL(url);
  }
};

const editProject = item => {
  setProjectItem({ ...item, place: item.place || '', desc: item.desc || '' });
};

const addProject = async e => {
  e.preventDefault();
  if (!projectItem.image) {
    alert('Choose a photo or enter a direct image URL.');
    return;
  }
  try {
    const response = await fetch(
      API_BASE + '/api/projects' + (projectItem.id ? '/' + projectItem.id : ''),
      {
        method: projectItem.id ? 'PUT' : 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(projectItem)
      }
    );
    if (!response.ok) throw new Error('Save failed');
    const project = await response.json();
    setProjects(items => projectItem.id
      ? items.map(item => item.id === project.id ? project : item)
      : [project, ...items]);
    setProjectItem({ title: '', place: '', desc: '', image: '' });
  } catch {
    alert('Could not save project. Check your login and photo.');
  }
};

const deleteProject = async id => {
  if (!window.confirm('Delete this project?')) return;

  try {
    const response = await fetch(
      API_BASE + '/api/projects/' + id,
      {
        method: 'DELETE',
        credentials: 'include'
      }
    );

    if (!response.ok) throw new Error('Delete failed');

    setProjects(items => items.filter(item => item.id !== id));
  } catch {
    alert('Could not delete project. Check your login.');
  }
};

 const remove=(key,id,setter,current)=>{const next=current.filter(x=>x.id!==id);setter(next);save(key,next);};

 const updateMixer = (id, patch) => {
   setMixers(items => items.map(m =>
     m.id === id ? { ...m, ...patch } : m
   ));
 };

 const saveMixer = async (m) => {
   try {
     const response = await fetch(
       API_BASE + '/api/owner/fleet/' + m.dbId,
       {
         method: 'PATCH',
         credentials: 'include',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({
           status: m.status,
           customer: m.customer,
           site: m.site,
           phone: m.phone,
           startDate: m.startDate,
           expectedReturn: m.expectedReturn
         })
       }
     );

     if (!response.ok) throw new Error('Save failed');

     alert('Mixer details saved successfully.');
   } catch {
     alert('Could not save. Check your login and dates.');
   }
 };

 const availableMixers=mixers.filter(m=>m.status==='Available').length;
 const busyMixers=mixers.filter(m=>m.status==='Busy').length;
 const Header=()=> <header className="header"><a className="brand" href="#/home" onClick={e=>{e.preventDefault();go('home')}}><img className="brand-logo" src={earthmoversLogo} alt="" /><span><b>SHREE SIDDHIVINAYAK</b><small>EARTHMOVERS</small></span></a><button className="menu-btn" onClick={()=>setMobile(!mobile)} aria-label="Toggle menu">{mobile?<X/>:<Menu/>}</button><nav className={mobile?'nav open':'nav'}>{[['home','Home'],['equipment','Equipment'],['projects','Our Work'],['about','About'],['contact','Contact']].map(([p,l])=><button key={p} className={page===p?'active':''} onClick={()=>go(p)}>{l}</button>)}<button className="nav-cta" onClick={()=>go('contact')}>Get a quote <ArrowUpRight size={16}/></button></nav></header>;
 const Footer=()=> <footer className="footer"><div className="footer-main"><div className="brand footer-brand"><img className="brand-logo" src={earthmoversLogo} alt="" /><span><b>SHREE SIDDHIVINAYAK</b><small>EARTHMOVERS</small></span></div><p>Dependable machinery support for construction, concrete and road projects.</p><div className="footer-links"><button onClick={()=>go('equipment')}>Equipment</button><button onClick={()=>go('projects')}>Our work</button><button onClick={()=>go('contact')}>Contact</button><button onClick={()=>go('owner')}>Owner login</button></div></div><div className="copyright">© {new Date().getFullYear()} Shree Siddhivinayak Earthmovers. All rights reserved. <span>Sagar, Madhya Pradesh</span></div></footer>;
 const equipmentGuidance={
 'Ajax Fiori Transit Mixer':['On-site concrete production and delivery','Share the pour volume, site access and expected working hours.'],
 'Concrete Pump':['Placing concrete at slabs, roofs and other pour locations','Share the pour height, reach needed and access for the pump.'],
 'Road Roller':['Compaction during road and surface preparation','Share the surface material, area and stage of road work.'],
 'Soil Compactor':['Ground preparation and soil compaction','Share soil conditions, site area and access restrictions.'],
 'Centering Plates':['Formwork and shuttering support for concrete work','Share the required plate sizes, quantity and hire period.']
 };
 const EquipmentCards=({items=shown}={})=><div className="equipment-grid">{items.map(x=><article className="equipment-card" key={x.id}><div className="equipment-image"><img src={x.image} alt={x.name}/><span>{x.tag||x.category}</span></div><div className="equipment-info"><small>{x.category}</small><h3>{x.name}</h3><p>{x.desc}</p>{equipmentGuidance[x.name]&&<details className="equipment-details"><summary>Applications & site details</summary><p><b>Typical use</b> {equipmentGuidance[x.name][0]}</p><p><b>Before booking</b> {equipmentGuidance[x.name][1]}</p></details>}<button className="text-link" onClick={()=>{setForm(f=>({...f,equipment:x.name}));go('contact')}}>Enquire about equipment <ChevronRight size={16}/></button></div></article>)}</div>;
 const Home=()=> <><section className="hero"><div className="hero-bg"/><div className="hero-content"><div className="eyebrow"><span/> CONSTRUCTION EQUIPMENT & RENTAL SERVICES <span className="eyebrow-line"/></div><h1>Powering the work<br/>that <em>builds tomorrow.</em></h1><p>Reliable construction equipment and earthmoving machinery rental services for concrete, road and infrastructure projects in Sagar and beyond.</p><div className="hero-actions"><button className="btn-primary" onClick={()=>go('equipment')}>Explore equipment <ArrowUpRight size={17}/></button><button className="btn-outline" onClick={()=>go('contact')}>Request a quote</button></div><div className="hero-proof"><div><b>01</b><span>Reliable equipment</span></div><div><b>02</b><span>Site-ready support</span></div><div><b>03</b><span>Local service</span></div></div></div><div className="hero-side-note">SAGAR · MADHYA PRADESH</div></section><section className="stats"><div><Truck/><b>Concrete & Road</b><span>Equipment solutions</span></div><div><ShieldCheck/><b>Dependable support</b><span>For your project needs</span></div><div><Clock3/><b>Responsive service</b><span>Enquiry-led assistance</span></div><div><MapPin/><b>Sagar, M.P.</b><span>Locally based</span></div></section><section className="section"><div className="section-heading"><div><div className="eyebrow dark">OUR EQUIPMENT</div><h2>Machines that move<br/><em>projects forward.</em></h2></div><button className="text-link" onClick={()=>go('equipment')}>View all equipment <ArrowUpRight size={17}/></button></div>{EquipmentCards({items:equipment.slice(0,3)})}</section><section className="feature-band"><div className="feature-image"><img src="https://images.unsplash.com/photo-1541888946425-d81bb19240f5?auto=format&fit=crop&w=1400&q=85" alt="Construction site"/></div><div className="feature-copy"><div className="eyebrow">BUILT AROUND YOUR SITE NEEDS</div><h2>Equipment support<br/>you can <em>count on.</em></h2><p>From concrete placement to road compaction, we help contractors and project teams find the right machinery support for the job.</p><button className="btn-primary" onClick={()=>go('about')}>Know our business <ArrowUpRight size={17}/></button></div></section><section className="section work-preview"><div className="section-heading"><div><div className="eyebrow dark">ON THE GROUND</div><h2>Work that speaks<br/><em>for itself.</em></h2></div><button className="text-link" onClick={()=>go('projects')}>Explore past work <ArrowUpRight size={17}/></button></div><div className="project-grid">{projects.slice(0,2).map(p=><div className="project-card" key={p.id}><img src={p.image} alt={p.title}/><div><small>{p.place}</small><h3>{p.title}</h3></div></div>)}</div></section><section className="cta-strip"><div><div className="eyebrow">HAVE A PROJECT COMING UP?</div><h2>Let's get your site<br/><em>moving.</em></h2></div><button className="btn-primary" onClick={()=>go('contact')}>Talk to our team <ArrowUpRight size={17}/></button></section></>;
 const EquipmentPage=()=> <><PageHero eyebrow="OUR FLEET" title={<>Equipment for<br/><em>every stage of work.</em></>} desc="Explore our construction, concrete and road equipment categories. Contact us with your project requirements for availability and rental details."/><section className="section inner-section">{catalogueOffline&&<p className="data-note" role="status">Showing the sample equipment catalogue. Live inventory is temporarily unavailable.</p>}<div className="filters">{categories.map(c=><button key={c} className={filter===c?'selected':''} onClick={()=>setFilter(c)}>{c}</button>)}</div>{EquipmentCards()}</section><RentalGuide/></>;
 const ProjectsPage=()=> <><PageHero eyebrow="PROJECT EXPERIENCE" title={<>Out in the field.<br/><em>Making progress.</em></>} desc="A look at the kind of construction and infrastructure work our equipment supports. Project photos and details can be updated by the owner."/><section className="section inner-section">{galleryOffline&&<p className="data-note" role="status">Showing example images. The live project gallery is temporarily unavailable.</p>}{!projects.length&&<p className="data-note">No projects have been added yet.</p>}<div className="project-grid full">{projects.map(p=><article className="project-card" key={p.id}><img src={p.image} alt={p.title}/><div><small>{p.place}</small><h3>{p.title}</h3><p>{p.desc}</p></div></article>)}</div></section></>;
 const AboutPage=()=> <><PageHero eyebrow="ABOUT THE BUSINESS" title={<>Grounded in work.<br/><em>Driven by reliability.</em></>} desc="Shree Siddhivinayak Earthmovers provides construction equipment and earthmoving machinery rental services from Sagar, Madhya Pradesh."/><section className="section about-layout"><div><div className="eyebrow dark">OUR APPROACH</div><h2>Practical machinery<br/>support for <em>real projects.</em></h2></div><div className="about-copy"><p>We support construction teams with concrete and road equipment, including Ajax Fiori transit mixers, concrete pumps, road rollers, soil compactors and centering plates.</p><p>Our focus is to make it easier for customers to enquire about equipment, discuss site requirements and connect with the business for rental support.</p><div className="proprietor"><span className="proprietor-icon"><HardHat/></span><div><small>PROPRIETOR</small><b>Vaibhav Chaturvedi</b></div></div></div></section></>;
 const ContactPage=()=> <><PageHero eyebrow="LET'S DISCUSS YOUR REQUIREMENT" title={<>Tell us what your<br/><em>site needs.</em></>} desc="Share your site location, equipment needs and preferred dates. Our team can discuss availability, transport and rental arrangements with you."/><section className="section contact-layout"><div className="contact-details"><div className="eyebrow dark">GET IN TOUCH</div><h2>Start a conversation.</h2><p>For equipment availability, rental enquiries and project discussions, call or send a WhatsApp message to our team in Sagar.</p><div className="contact-line"><MapPin/><div><b>Location</b><span>Sagar, Madhya Pradesh, India</span></div></div><div className="contact-line"><Users/><div><b>Proprietor</b><span>Vaibhav Chaturvedi</span></div></div><div className="contact-line"><Phone/><div><b>Call us</b><span><a href="tel:+917999923690">+91 79999 23690</a></span><span><a href="tel:+917909388496">+91 79093 88496</a></span></div></div><div className="contact-line"><MessageCircle/><div><b>WhatsApp us</b><div className="contact-actions"><a className="contact-action" href="https://wa.me/917999923690" target="_blank" rel="noreferrer">WhatsApp 79999 23690 <ArrowUpRight size={13}/></a><a className="contact-action" href="https://wa.me/917909388496" target="_blank" rel="noreferrer">WhatsApp 79093 88496 <ArrowUpRight size={13}/></a></div></div></div><div className="planning-card"><div className="eyebrow dark">BEFORE YOU ENQUIRE</div><h3>Helpful site details</h3><ul><li>Equipment type and number of machines required</li><li>Site location and access for delivery vehicles</li><li>Expected start date and rental duration</li><li>Work type, ground conditions and site contact</li></ul><p>Availability and rental terms can be confirmed during your discussion.</p></div></div><form className="contact-form" onSubmit={submitEnquiry}><div className="eyebrow dark">RENTAL ENQUIRY</div><h3>Request equipment details</h3>{notice&&<div className={notice.startsWith('Unable')?'error':'success'} role="status">{!notice.startsWith('Unable')&&<CheckCircle2 size={17}/>} {notice}</div>}{shareLink&&<a className="share-enquiry" href={shareLink} target="_blank" rel="noreferrer"><MessageCircle size={17}/> Share saved enquiry on WhatsApp <ArrowUpRight size={15}/></a>}<div className="form-row"><label>Your name<input required value={form.name} onChange={e=>setForm({...form,name:e.target.value})} placeholder="Full name"/></label><label>Phone number<input required type="tel" pattern="[0-9+() -]{8,}" value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} placeholder="Mobile number"/></label></div><label>Equipment required<select required value={form.equipment} onChange={e=>setForm({...form,equipment:e.target.value})}><option value="">Select equipment</option>{equipment.map(x=><option key={x.id}>{x.name}</option>)}<option>Other / Not sure</option></select></label><label>Project location<input required value={form.location} onChange={e=>setForm({...form,location:e.target.value})} placeholder="Village, city or site address"/></label><div className="form-row"><label>Preferred start date<input type="date" value={form.startDate||''} onChange={e=>setForm({...form,startDate:e.target.value})}/></label><label>Rental duration<input value={form.duration||''} onChange={e=>setForm({...form,duration:e.target.value})} placeholder="e.g. 3 days"/></label></div><div className="form-row"><label>Number of machines<input type="number" min="1" value={form.quantity||''} onChange={e=>setForm({...form,quantity:e.target.value})} placeholder="e.g. 2"/></label><label>Project type<select value={form.projectType||''} onChange={e=>setForm({...form,projectType:e.target.value})}><option value="">Select project type</option><option>Concrete construction</option><option>Road work</option><option>Earthwork</option><option>Other</option></select></label></div><label>Tell us about your requirement<textarea rows="4" value={form.message} onChange={e=>setForm({...form,message:e.target.value})} placeholder="Site access, work schedule or other details"/></label><button className="btn-primary full-btn">Save enquiry <ArrowUpRight size={17}/></button><small className="form-note">Your enquiry is sent to the team when the online service is connected. You can also use the WhatsApp links.</small></form></section><RentalGuide/></>;
 function RentalGuide(){return <section className="section rental-guide"><div className="section-heading"><div><div className="eyebrow dark">RENTAL GUIDE</div><h2>Plan your <em>equipment hire.</em></h2></div></div><div className="guide-grid">{[['01','Identify the work','For concrete placement, discuss the pour location and access. For road or soil work, share the surface type and area to be compacted.'],['02','Confirm site requirements','Share the site address, entry restrictions, working hours and the number of machines needed.'],['03','Discuss rental terms','Ask about availability, rental duration, transport, operator arrangements and the basis of the quote.']].map(([n,t,d])=><article key={n}><span>{n}</span><h3>{t}</h3><p>{d}</p></article>)}</div><div className="faq"><h3>Common questions</h3>{[['How do I check availability?','Call or WhatsApp the team with the equipment name, site location and preferred dates. Availability depends on the current booking schedule.'],['What information affects a rental quote?','Equipment type, duration, quantity, site location and transport requirements can affect the quote. Discuss operator and fuel arrangements when requesting pricing.'],['Can I enquire if I am unsure which machine to use?','Yes. Describe the work, site conditions and access so the team can discuss suitable equipment options.']].map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}</div><button className="btn-primary" onClick={()=>go('contact')}>Discuss your requirement <ArrowUpRight size={17}/></button></section>}
 function PageHero({eyebrow,title,desc}){return <section className="page-hero"><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{desc}</p></section>}
 const OwnerLogin=()=> <section className="login-wrap"><div className="login-card"><div className="login-icon"><LayoutDashboard/></div><div className="eyebrow dark">OWNER ACCESS</div><h2>Business dashboard</h2><p>Sign in to manage equipment listings, enquiries and project gallery.</p><form onSubmit={login}><label>Username<input name="username" required placeholder="Owner username"/></label><label>Password<input name="password" type="password" required placeholder="Password"/></label>{loginError&&<div className="error">{loginError}</div>}<button className="btn-primary full-btn">Sign in <ArrowUpRight size={17}/></button></form><small>Use your owner account to access the dashboard.</small></div></section>;
 const Dashboard=()=> <section className="dashboard section"><div className="dash-top"><div><div className="eyebrow dark">OWNER WORKSPACE</div><h2>Business overview</h2><p>Manage your fleet, public-facing information and customer enquiries.</p></div><button className="btn-outline dark-btn" onClick={logout}><LogOut size={16}/> Sign out</button></div><div className="dash-stats"><div><ClipboardList/><b>{enquiries.length}</b><span>Total enquiries</span></div><div><Truck/><b>{availableMixers} / {mixers.length}</b><span>Mixers available</span></div><div><Wrench/><b>{busyMixers}</b><span>Mixers currently busy</span></div></div><div className="dash-panel fleet-panel"><div className="fleet-heading"><div><h3><Truck/> Transit mixer fleet</h3><p>Update each of your 7 machines whenever its booking or availability changes.</p></div><span className="fleet-count">{availableMixers} available · {busyMixers} busy</span></div><div className="fleet-list">{mixers.map(m=><div className="mixer-row" key={m.id}><div className="mixer-identity"><b>{m.id}</b><span>{m.name}</span><em className={m.status==='Available'?'status-available':'status-busy'}>{m.status}</em></div><div className="mixer-fields"><label>Status<select value={m.status} onChange={e=>updateMixer(m.id,{status:e.target.value,...(e.target.value==='Available'?{customer:'',site:'',phone:'',startDate:'',expectedReturn:''}:{})})}><option>Available</option><option>Busy</option></select></label><label>Customer / contractor<input value={m.customer} onChange={e=>updateMixer(m.id,{customer:e.target.value})} placeholder="Customer name"/></label><label>Site / project location<input value={m.site} onChange={e=>updateMixer(m.id,{site:e.target.value})} placeholder="Where is machine working?"/></label><label>Contact number<input value={m.phone} onChange={e=>updateMixer(m.id,{phone:e.target.value})} placeholder="Customer phone"/></label><label>Booked from<input type="date" value={m.startDate} onChange={e=>updateMixer(m.id,{startDate:e.target.value})}/></label><label>Expected free date<input type="date" value={m.expectedReturn} onChange={e=>updateMixer(m.id,{expectedReturn:e.target.value})}/></label></div>
 <button className="btn-primary" type="button"
   onClick={() => saveMixer(m)}>
   Save mixer
 </button>
 <BookingHistory mixerId={m.dbId} />
 </div>)}</div><p className="fleet-help">Tip: Set a machine to Available when it returns. Customer and site details stay in the record for reference.</p></div><div className="dash-grid"><div className="dash-panel"><h3><Truck/> Manage equipment</h3><form className="admin-form" onSubmit={addEquipment}><input required placeholder="Equipment name" value={newItem.name} onChange={e=>setNewItem({...newItem,name:e.target.value})}/><input required placeholder="Category" value={newItem.category} onChange={e=>setNewItem({...newItem,category:e.target.value})}/><input placeholder="Short tag (e.g. Road work)" value={newItem.tag} onChange={e=>setNewItem({...newItem,tag:e.target.value})}/><input placeholder="Image URL (optional)" value={newItem.image} onChange={e=>setNewItem({...newItem,image:e.target.value})}/><textarea required placeholder="Description" value={newItem.desc} onChange={e=>setNewItem({...newItem,desc:e.target.value})}/><button className="btn-primary"><Plus size={16}/> Add equipment</button></form><div className="admin-list">{equipment.map(x=><div key={x.id}><span>{x.name}<small>{x.category}</small></span><button aria-label="Delete equipment" onClick={()=>deleteEquipment(x.id)}><Trash2 size={16}/></button></div>)}</div></div><div className="dash-panel"><h3><ImageIcon/> Manage past work</h3><form className="admin-form" onSubmit={addProject}><input required placeholder="Project title" value={projectItem.title} onChange={e=>setProjectItem({...projectItem,title:e.target.value})}/><input placeholder="Location" value={projectItem.place} onChange={e=>setProjectItem({...projectItem,place:e.target.value})}/><label>Choose a photo
<input key={projectItem.id || 'new'} type="file" accept="image/jpeg,image/png,image/webp" onChange={selectProjectPhoto}/>
</label>
<input placeholder="Or paste a direct image URL" value={projectItem.image?.startsWith('data:') ? '' : (projectItem.image || '')} onChange={e=>setProjectItem({...projectItem,image:e.target.value})}/>
{projectItem.image && <img src={projectItem.image} alt="Photo preview" style={{maxWidth:'100%',maxHeight:160,objectFit:'contain'}}/>}<textarea placeholder="Project description" value={projectItem.desc} onChange={e=>setProjectItem({...projectItem,desc:e.target.value})}/><button className="btn-primary"><Plus size={16}/> {projectItem.id ? 'Save changes' : 'Add project'}</button>
{projectItem.id && <button type="button" onClick={()=>setProjectItem({title:'',place:'',desc:'',image:''})}>Cancel editing</button>}</form><div className="admin-list">{projects.map(x=><div key={x.id}><span>{x.title}<small>{x.place}</small></span><button type="button" onClick={()=>editProject(x)}>Edit</button><button aria-label="Delete project" onClick={()=>deleteProject(x.id)}><Trash2 size={16}/></button></div>)}</div></div></div><div className="dash-panel enquiries-panel"><h3><FileText/> Customer enquiries</h3>{enquiries.length===0?<p className="empty">No enquiries yet. Customer form submissions will appear here on this browser.</p>:<div className="table-wrap"><table><thead><tr><th>Date</th><th>Customer</th><th>Phone</th><th>Equipment</th><th>Location / message</th><th>Status</th></tr></thead><tbody>{enquiries.map(x=><tr key={x.id}><td>{x.date}</td><td>{x.name}</td><td>{x.phone}</td><td>{x.equipment}</td><td>
 <select value={x.status || 'New'}
   onChange={e => updateEnquiryStatus(x.id, e.target.value)}>
   {['New','Contacted','Booked','Closed'].map(status =>
     <option key={status}>{status}</option>
   )}
 </select>
</td><td>{x.location} {[x.projectType,x.startDate,x.duration,x.quantity&&'Qty: '+x.quantity,x.message].filter(Boolean).join(' · ')}</td></tr>)}</tbody></table></div>}</div><div className="notice-box"><ShieldCheck/><p><b>Important:</b> This is a frontend prototype. Data is saved only in the current browser using local storage. For real owner-only access, shared customer enquiries, accounts, invoices and secure records, a backend and database must be added.</p></div></section>;

 const updateEnquiryStatus = async (id, status) => {
   try {
     const response = await fetch(
       API_BASE + '/api/owner/enquiries/' + id,
       {
         method: 'PATCH',
         credentials: 'include',
         headers: { 'Content-Type': 'application/json' },
         body: JSON.stringify({ status })
       }
     );

     if (!response.ok) throw new Error('Update failed');

     setEnquiries(items => items.map(item =>
       item.id === id ? { ...item, status } : item
     ));
   } catch {
     alert('Could not update status. Please try again.');
   }
 };


 useEffect(() => {
   if (!logged) return;

   let cancelled = false;

   const loadFleet = async () => {
     try {
       const response = await fetch(
         API_BASE + '/api/owner/fleet',
         { credentials: 'include' }
       );

       if (!response.ok) throw new Error('Load failed');

       const rows = await response.json();

       if (!cancelled) {
         setMixers(rows.map(row => ({
           id: row.machine_code,
           dbId: row.id,
           name: row.name,
           status: row.status,
           customer: row.customer || '',
           site: row.site || '',
           phone: row.phone || '',
           startDate: row.start_date || '',
           expectedReturn: row.expected_return || ''
         })));
       }
     } catch {
       if (!cancelled) alert('Could not load the mixer fleet.');
     }
   };

   loadFleet();
   return () => { cancelled = true; };
 }, [logged]);

 useEffect(() => {
  if (!logged) return;

  const refreshEnquiries = async () => {
    try {
      const response = await fetch(
        API_BASE + '/api/owner/enquiries',
        { credentials: 'include' }
      );

      if (response.status === 401) {
        setLogged(false);
        setEnquiries([]);
        window.location.hash = '/owner';
        setPage('owner');
        return;
      }

      if (!response.ok) return;

      const rows = await response.json();

      setEnquiries(rows.map(row => ({
        id: row.id,
        name: row.customer_name,
        phone: row.phone,
        equipment: row.equipment,
        location: row.location,
        message: row.message,
        projectType: row.project_type,
        startDate: row.start_date ? String(row.start_date).slice(0, 10) : '',
        duration: row.duration,
        quantity: row.quantity,
        date: new Date(row.created_at)
          .toLocaleDateString('en-IN'),
        status: row.status
      })));
    } catch {
      console.warn('Could not refresh enquiries');
    }
  };

  refreshEnquiries();

  const interval = setInterval(
    refreshEnquiries,
    15000
  );

  return () => clearInterval(interval);
}, [logged]);

 useEffect(() => {
   let cancelled = false;

   const loadEquipment = async () => {
     try {
       const response = await fetch(
         API_BASE + '/api/equipment'
       );

       if (!response.ok) throw new Error('Load failed');

       const rows = await response.json();

       if (!cancelled) {
         setCatalogueOffline(false);
         setEquipment(rows.map(normalizeEquipment));
       }
     } catch {
       if (!cancelled) setCatalogueOffline(true);
     }
   };

   loadEquipment();
   return () => { cancelled = true; };
 }, []);


 useEffect(() => {
   let cancelled = false;

   const loadProjects = async () => {
     try {
       const response = await fetch(
         API_BASE + '/api/projects'
       );

       if (!response.ok) throw new Error('Load failed');

       const rows = await response.json();

       if (!cancelled) { setGalleryOffline(false); setProjects(rows); }
     } catch {
       if (!cancelled) setGalleryOffline(true);
     }
   };

   loadProjects();
   return () => { cancelled = true; };
 }, []);

 let content=page==='home'?Home():page==='equipment'?EquipmentPage():page==='projects'?ProjectsPage():page==='about'?AboutPage():page==='contact'?ContactPage():page==='owner'?OwnerLogin():page==='dashboard'&&logged?Dashboard():OwnerLogin();
 return <><div id="top">{Header()}{content}{Footer()}</div></>;
}

createRoot(document.getElementById('root')).render(<App/>);
