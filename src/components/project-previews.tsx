import { Activity, ArrowUpRight, BrainCircuit, ChevronRight, Heart, MapPin, MessageCircle, Mountain, Search, ShoppingBag, SlidersHorizontal, Sparkles, Star } from "lucide-react";

function Phone({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <div className={`preview-phone ${className}`}><div className="phone-status"><span>9:41</span><span>● ▰</span></div><div className="phone-island" /><div className="phone-content">{children}</div><div className="phone-home" /></div>;
}

export function TravelPreview() {
  return <div className="project-preview travel-preview" aria-hidden="true">
    <Phone className="phone-back"><div className="mini-logo"><Mountain size={14} /> paradise</div><div className="landscape landscape-wide"><span>Your next<br />great escape.</span></div><h5>A day in the hill country</h5><div className="itinerary-row"><i />Nine Arch Bridge<span>09:00</span></div><div className="itinerary-row"><i />Little Adam&apos;s Peak<span>11:30</span></div><div className="itinerary-row"><i />Ravana Falls<span>14:00</span></div><div className="mini-map"><span>Ella</span><MapPin size={20} /></div></Phone>
    <Phone className="phone-front"><div className="mini-logo"><Mountain size={14} /> paradise<span>☀</span></div><p className="mini-greeting">Your island story starts here.</p><h4>Find your<br />kind of paradise.</h4><div className="mini-search"><Search size={11} />Where to next?<SlidersHorizontal size={11} /></div><div className="mini-tabs"><b>For you</b><span>Nature</span><span>Coast</span></div><div className="landscape landscape-main"><div className="sun" /><div className="mountain mountain-back" /><div className="mountain mountain-front" /><div className="landscape-label"><span>Ella, Sri Lanka</span><b>Into the green.</b></div><span className="rating"><Star size={8} fill="currentColor" />4.9</span></div><div className="mini-assistant"><Sparkles size={13} /><span>A trip that feels like you.</span><ChevronRight size={12} /></div></Phone>
  </div>;
}

export function HealthPreview() {
  return <div className="project-preview health-preview" aria-hidden="true">
    <Phone className="phone-back"><div className="mini-logo purple-ink"><Heart size={14} fill="currentColor" />smartcare</div><h4>A little peace<br />of mind.</h4><div className="assistant-avatar"><BrainCircuit size={25} /></div><div className="chat-bubble">Hi! I&apos;m your cardiac health assistant. How can I help?</div><div className="chat-bubble outgoing">Explain my latest reading</div><div className="chat-bubble">Let&apos;s look at your heart activity together.</div><div className="mini-search chat-input">Ask a question<Sparkles size={12} /></div></Phone>
    <Phone className="phone-front"><div className="mini-logo purple-ink"><Heart size={14} fill="currentColor" />smartcare<span><Activity size={13} /></span></div><p className="mini-greeting">A healthier day starts here.</p><h4>Hello, there <span className="wave-dot" /></h4><div className="heart-panel"><div><span>Heart rate</span><Heart size={13} /></div><strong>72 <small>bpm</small></strong><svg viewBox="0 0 180 58"><path d="M0 32H30L35 25L41 39L48 7L57 52L65 29L72 32H108L114 23L120 40L128 10L138 49L145 30H180" fill="none" stroke="currentColor" strokeWidth="2" /></svg><span className="normal-pill">Live ECG preview</span></div><h5>Your daily overview</h5><div className="health-stats"><div><Activity size={14} /><b>24h</b><span>Monitoring</span></div><div><Heart size={14} /><b>Connected</b><span>Holter device</span></div></div><div className="mini-assistant purple-assistant"><Sparkles size={13} /><span>Your AI health companion</span><ChevronRight size={12} /></div></Phone>
  </div>;
}

export function ShopPreview() {
  return <div className="project-preview shop-preview" aria-hidden="true">
    <Phone className="phone-back"><div className="mini-logo orange-ink"><ShoppingBag size={14} />geniecart</div><h4>Found your<br />perfect match.</h4><div className="headphones"><span /><i /><b /></div><h5>Everyday wireless</h5><p className="mini-greeting">Big sound. Small footprint.</p><div className="product-rating"><Star size={10} fill="currentColor" /> 4.8 <span>Personalized pick</span></div><div className="comparison"><span>Sound quality<b>Excellent</b></span><span>Battery life<b>30 hours</b></span><span>Match score<b>96%</b></span></div><div className="mini-cart-button">Add to your collection<ShoppingBag size={12} /></div></Phone>
    <Phone className="phone-front"><div className="mini-logo orange-ink"><ShoppingBag size={14} />geniecart<span><ShoppingBag size={12} /></span></div><p className="mini-greeting">Less searching. More finding.</p><h4>Your taste.<br />Our intelligence.</h4><div className="mini-search"><Search size={11} />Find something you&apos;ll love</div><div className="mini-tabs"><b>Discover</b><span>Tech</span><span>Everyday</span></div><div className="product-grid"><div><div className="product-object object-headphones" /><b>Everyday audio</b><span>Made for your rhythm</span></div><div><div className="product-object object-speaker" /><b>Better sound</b><span>Small but mighty</span></div><div><div className="product-object object-watch" /><b>Stay connected</b><span>In every moment</span></div><div><div className="product-object object-lamp" /><b>A little light</b><span>For bright ideas</span></div></div><div className="mini-assistant orange-assistant"><Sparkles size={13} /><span>Let your agent find it.</span><ChevronRight size={12} /></div></Phone>
  </div>;
}

export function ModelPreview() {
  return <div className="project-preview model-preview" aria-hidden="true">
    <div className="model-browser"><div className="model-browser-bar"><span className="window-dots"><i /><i /><i /></span><span>research / playground</span><ArrowUpRight size={11} /></div><div className="model-browser-content"><div className="model-title"><div><BrainCircuit size={22} /></div><span>Qwen 2.5<strong>Small model. Big ideas.</strong></span><span className="model-live">3B</span></div><div className="model-tags"><span>4-bit quantization</span><span>QLoRA</span></div><div className="model-question"><MessageCircle size={14} /><span>How does DeepSeek approach<br />efficient language modeling?</span></div><div className="model-answer"><Sparkles size={15} /><div><b>Let&apos;s break it down.</b><p>DeepSeek explores efficient architectures that balance model capacity with computational cost.</p><div className="answer-code"><span>model</span> = Qwen2.5_3B<br /><span>adapter</span> = QLoRA(rank=16)<br /><span>knowledge</span> = research_papers</div><div className="answer-lines"><i /><i /><i /></div></div></div><div className="model-input">Curiosity is a good prompt.<ArrowUpRight size={15} /></div></div></div>
    <div className="model-sticker"><Sparkles size={18} /><span>Fine-tuned<br /><b>for deeper thinking.</b></span></div>
  </div>;
}

export function ProjectPreview({ kind }: { kind: "travel" | "health" | "shop" | "model" }) {
  switch (kind) {
    case "travel": return <TravelPreview />;
    case "health": return <HealthPreview />;
    case "shop": return <ShopPreview />;
    case "model": return <ModelPreview />;
  }
}
