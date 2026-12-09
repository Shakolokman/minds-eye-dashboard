'use client';
import { useState, useEffect } from 'react';
import { getTeam, addEntry, ROLE_LABELS } from '@/lib/store';
import { useSession } from '@/components/SessionProvider';

const StarRating = ({ value, onChange, label, low = 'Bad', high = 'Great' }) => (
  <div className="mb-5">
    <label className="block text-sm font-medium text-white mb-2">{label}</label>
    <div className="flex items-center gap-1">
      {[1,2,3,4,5,6,7,8,9,10].map(n => (
        <button key={n} type="button" onClick={() => onChange(n)}
          className={`w-7 h-7 rounded transition-all text-xs font-bold ${n <= value ? 'bg-brand-gold text-brand-darkest' : 'bg-brand-slate/40 text-brand-muted hover:bg-brand-slate/60'}`}>
          {n}
        </button>
      ))}
    </div>
    <div className="flex justify-between text-xs text-brand-muted mt-1"><span>{low}</span><span>{high}</span></div>
  </div>
);

const Field = ({ label, required, children }) => (
  <div className="mb-4">
    <label className="block text-sm font-medium text-white mb-1.5">{label}{required && <span className="text-brand-gold ml-0.5">*</span>}</label>
    {children}
  </div>
);

const RadioGroup = ({ label, required, options, value, onChange }) => (
  <Field label={label} required={required}>
    <div className="flex gap-3">
      {options.map(opt => (
        <button key={opt.value} type="button" onClick={() => onChange(opt.value)}
          className={`flex-1 py-2.5 rounded-lg text-sm font-medium border transition-all ${
            value === opt.value ? 'bg-brand-gold/15 border-brand-gold/50 text-brand-gold' : 'bg-brand-darker border-brand-slate/40 text-brand-muted hover:border-brand-slate/60'
          }`}>
          {opt.label}
        </button>
      ))}
    </div>
  </Field>
);

export default function SubmitPage() {
  const session = useSession();
  // A logged-in DM setter can only submit as themselves.
  const lockedId = session && session.role !== 'admin' ? session.memberId : null;
  const [allTeam, setTeam] = useState([]);
  const team = lockedId ? allTeam.filter(m => m.id === lockedId) : allTeam;
  const [selectedMember, setSelectedMember] = useState('');
  const [selectedRole, setSelectedRole] = useState('');
  const [mounted, setMounted] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Form state
  const [form, setForm] = useState({
    date: new Date().toISOString().split('T')[0],
    winOfDay: '', hoursWorked: '', timeManagement: 0, performance: 0, analyzeDay: '',
    outbounds: '', inbounds: '', followUpsFirst: '', followUpsInConvo: '', replies: '',
    qualifiedConvos: '', pitchedCalls: '', bookingLinksSent: '', bookedTC: '', bookedSC: '', notes: '',
    // Triage
    leadName: '', leadEmail: '', showUp: '', qualified: '', bookedForSC: '',
    leadQuality: 0, callRecording: '', ghlUpdated: false,
    // Closer
    closed: '', totalDealSize: '', cashCollected: '', paymentMethod: '', paymentType: '', paymentDetails: '',
    discoveryRating: 0, pitchRating: 0, objectionRating: 0, performanceNotes: '',
    // Call Tracker
    workshopOrganic: '', workshopAds: '', auditAds: '', linkInBio: '',
    youtube: '', email: '', linkedinOutbound: '', referral: '',
    // Phone Setter
    dials: '', noAnswers: '', unqualifiedLeads: '',
    tcBookedWorkshop: '', tcBookedPipeline: '', scBooked: '', scBookedWorkshop: '',
    followUpsCalled: '', tcFromFollowUps: '', scFromFollowUps: '',
    notInterested: '', callBackRequests: '',
  });

  useEffect(() => { async function load() { setTeam(await getTeam()); setMounted(true); } load(); }, []);

  // Pre-select the locked member once the team has loaded.
  useEffect(() => {
    if (mounted && lockedId && selectedMember !== lockedId && team.length) handleMemberSelect(lockedId);
  }, [mounted, lockedId, team.length]); // eslint-disable-line react-hooks/exhaustive-deps

  const member = team.find(m => m.id === selectedMember);
  const memberRoles = (member?.roles && member.roles.length) ? member.roles : (member?.role ? [member.role] : []);
  const multiRoles = memberRoles.length > 1 ? memberRoles : null;
  const role = multiRoles ? selectedRole : memberRoles[0];

  // When selecting a member, auto-set role if single-role, clear if multi-role
  const handleMemberSelect = (id) => {
    setSelectedMember(id);
    const m = team.find(t => t.id === id);
    const mr = (m?.roles && m.roles.length) ? m.roles : (m?.role ? [m.role] : []);
    if (mr.length > 1) {
      setSelectedRole(''); // force them to pick
    } else {
      setSelectedRole(mr[0] || '');
    }
  };

  const updateForm = (key, val) => setForm(prev => ({ ...prev, [key]: val }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedMember || !role) return;
    await addEntry({ ...form, memberId: selectedMember, formType: role });
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
      setForm(prev => ({
        ...prev, date: new Date().toISOString().split('T')[0],
        winOfDay: '', hoursWorked: '', timeManagement: 0, performance: 0, analyzeDay: '',
        outbounds: '', inbounds: '', followUpsFirst: '', followUpsInConvo: '', replies: '',
        qualifiedConvos: '', pitchedCalls: '', bookingLinksSent: '', bookedTC: '', bookedSC: '', notes: '',
        leadName: '', leadEmail: '', showUp: '', qualified: '', bookedForSC: '',
        leadQuality: 0, callRecording: '', ghlUpdated: false,
        closed: '', totalDealSize: '', cashCollected: '', paymentMethod: '', paymentType: '', paymentDetails: '',
        discoveryRating: 0, pitchRating: 0, objectionRating: 0, performanceNotes: '',
        workshopOrganic: '', workshopAds: '', auditAds: '', linkInBio: '',
        youtube: '', email: '', linkedinOutbound: '', referral: '',
        dials: '', noAnswers: '', unqualifiedLeads: '',
        tcBookedWorkshop: '', tcBookedPipeline: '', scBooked: '', scBookedWorkshop: '',
        followUpsCalled: '', tcFromFollowUps: '', scFromFollowUps: '',
        notInterested: '', callBackRequests: '',
      }));
      if (!lockedId && (role === 'setter' || role === 'outbound' || role === 'phone_setter')) setSelectedMember('');
    }, 2000);
  };

  if (!mounted) return <div className="flex items-center justify-center min-h-screen"><div className="w-8 h-8 border-2 border-brand-gold border-t-transparent rounded-full animate-spin" /></div>;

  if (submitted) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center animate-slide-up">
          <div className="w-16 h-16 bg-brand-gold/15 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-brand-gold" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
          </div>
          <h2 className="text-xl font-display font-bold text-white mb-1">Report Submitted!</h2>
          <p className="text-brand-muted text-sm">{role === 'setter' || role === 'outbound' || role === 'phone_setter' ? 'Redirecting...' : 'Submit another call report or go back.'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto">
      <h1 className="text-2xl font-display font-bold text-white mb-1">Submit Report</h1>
      <p className="text-sm text-brand-muted mb-6">Select your name to see your form.</p>

      {/* Member Selection */}
      <Field label="Who are you?" required>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
          {team.map(m => (
            <button key={m.id} type="button" onClick={() => handleMemberSelect(m.id)}
              className={`flex items-center gap-2 p-3 rounded-xl border transition-all text-left ${
                selectedMember === m.id ? 'bg-brand-gold/10 border-brand-gold/50' : 'bg-brand-darker border-brand-slate/30 hover:border-brand-slate/50'
              }`}>
              <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-brand-darkest flex-shrink-0" style={{ backgroundColor: m.color }}>
                {m.name[0]}
              </div>
              <div>
                <p className={`text-sm font-medium ${selectedMember === m.id ? 'text-brand-gold' : 'text-white'}`}>{m.name}</p>
                <p className="text-xs text-brand-muted">{((m.roles && m.roles.length ? m.roles : [m.role]).map(r => ROLE_LABELS[r]).join(' / '))}</p>
              </div>
            </button>
          ))}
        </div>
      </Field>

      {/* Role Picker for multi-role members */}
      {member && multiRoles && (
        <div className="mt-4 animate-fade-in">
          <Field label="What type of report?" required>
            <div className="flex gap-3">
              {multiRoles.map(r => (
                <button key={r} type="button" onClick={() => setSelectedRole(r)}
                  className={`flex-1 py-3 rounded-xl text-sm font-medium border transition-all ${
                    selectedRole === r ? 'bg-brand-gold/15 border-brand-gold/50 text-brand-gold' : 'bg-brand-darker border-brand-slate/40 text-brand-muted hover:border-brand-slate/60'
                  }`}>
                  {r === 'triager' && '📋 Triage Call'}
                  {r === 'closer' && '💰 Sales Call'}
                  {r === 'setter' && '📤 DM Setting'}
                  {r === 'outbound' && '📤 Outbound'}
                  {r === 'phone_setter' && '📞 Phone Setting'}
                  {r === 'call_tracker' && '📊 Call Tracker'}
                </button>
              ))}
            </div>
          </Field>
        </div>
      )}

      {/* Form */}
      {role && (
        <form onSubmit={handleSubmit} className="mt-6 animate-fade-in">
          <div className="bg-brand-surface border border-brand-slate/30 rounded-xl p-6">
            <h2 className="text-lg font-display font-bold text-white mb-1">
              {role === 'setter' && 'DM Setter EOD Report'}
              {role === 'outbound' && 'Outbound Report'}
              {role === 'triager' && 'Triage Call Report'}
              {role === 'closer' && 'Sales Call Report'}
              {role === 'phone_setter' && 'Phone Setter EOD Report'}
              {role === 'call_tracker' && 'Call Tracker Report'}
            </h2>
            <p className="text-xs text-brand-muted mb-5">
              {(role === 'setter' || role === 'outbound' || role === 'phone_setter' || role === 'call_tracker') ? 'One report per day' : 'One report per call'}
            </p>

            {/* Date */}
            <Field label="Report Date" required>
              <input type="date" className="input-field" value={form.date} onChange={e => updateForm('date', e.target.value)} required />
            </Field>

            {/* ========== SETTER FORM ========== */}
            {role === 'setter' && (
              <>
                <Field label="Win of the Day 🏆" required>
                  <input className="input-field" value={form.winOfDay} onChange={e => updateForm('winOfDay', e.target.value)} placeholder="What was your biggest win today?" required />
                </Field>
                <Field label="Hours Worked" required>
                  <input className="input-field" value={form.hoursWorked} onChange={e => updateForm('hoursWorked', e.target.value)} placeholder="e.g. 3pm - 11pm" required />
                </Field>
                <StarRating label="Time Management" value={form.timeManagement} onChange={v => updateForm('timeManagement', v)} />
                <StarRating label="Performance Satisfaction" value={form.performance} onChange={v => updateForm('performance', v)} />
                <Field label="Analyze Your Day" required>
                  <textarea className="input-field min-h-[80px]" value={form.analyzeDay} onChange={e => updateForm('analyzeDay', e.target.value)} placeholder="What went well? What can be improved?" required />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Outbounds" required><input type="number" className="input-field" value={form.outbounds} onChange={e => updateForm('outbounds', e.target.value)} required /></Field>
                  <Field label="Inbounds" required><input type="number" className="input-field" value={form.inbounds} onChange={e => updateForm('inbounds', e.target.value)} required /></Field>
                  <Field label="Follow Ups (1st msg)" required><input type="number" className="input-field" value={form.followUpsFirst} onChange={e => updateForm('followUpsFirst', e.target.value)} required /></Field>
                  <Field label="Follow Ups (In convo)" required><input type="number" className="input-field" value={form.followUpsInConvo} onChange={e => updateForm('followUpsInConvo', e.target.value)} required /></Field>
                  <Field label="Replies" required><input type="number" className="input-field" value={form.replies} onChange={e => updateForm('replies', e.target.value)} required /></Field>
                  <Field label="Qualified Convos" required><input type="number" className="input-field" value={form.qualifiedConvos} onChange={e => updateForm('qualifiedConvos', e.target.value)} required /></Field>
                  <Field label="Pitched Calls" required><input type="number" className="input-field" value={form.pitchedCalls} onChange={e => updateForm('pitchedCalls', e.target.value)} required /></Field>
                  <Field label="Booking Links Sent" required><input type="number" className="input-field" value={form.bookingLinksSent} onChange={e => updateForm('bookingLinksSent', e.target.value)} required /></Field>
                  <Field label="Triage Calls Booked" required><input type="number" className="input-field" value={form.bookedTC} onChange={e => updateForm('bookedTC', e.target.value)} required /></Field>
                  <Field label="Sales Calls Booked" required><input type="number" className="input-field" value={form.bookedSC} onChange={e => updateForm('bookedSC', e.target.value)} required /></Field>
                </div>
                <Field label="Notes"><textarea className="input-field min-h-[60px]" value={form.notes} onChange={e => updateForm('notes', e.target.value)} /></Field>
              </>
            )}

            {/* ========== OUTBOUND FORM ========== */}
            {role === 'outbound' && (
              <>
                <Field label="Win of the Day 🏆"><input className="input-field" value={form.winOfDay} onChange={e => updateForm('winOfDay', e.target.value)} /></Field>
                <Field label="Hours Worked" required>
                  <input className="input-field" value={form.hoursWorked} onChange={e => updateForm('hoursWorked', e.target.value)} placeholder="e.g. 3pm - 11pm" required />
                </Field>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Outbounds" required><input type="number" className="input-field" value={form.outbounds} onChange={e => updateForm('outbounds', e.target.value)} required /></Field>
                  <Field label="Follow Ups (1st msg)" required><input type="number" className="input-field" value={form.followUpsFirst} onChange={e => updateForm('followUpsFirst', e.target.value)} required /></Field>
                  <Field label="Follow Ups (In convo)"><input type="number" className="input-field" value={form.followUpsInConvo} onChange={e => updateForm('followUpsInConvo', e.target.value)} /></Field>
                </div>
                <Field label="Notes"><textarea className="input-field min-h-[60px]" value={form.notes} onChange={e => updateForm('notes', e.target.value)} /></Field>
              </>
            )}

            {/* ========== TRIAGE FORM ========== */}
            {role === 'triager' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Lead Name" required><input className="input-field" value={form.leadName} onChange={e => updateForm('leadName', e.target.value)} required /></Field>
                  <Field label="Lead Email" required><input type="email" className="input-field" value={form.leadEmail} onChange={e => updateForm('leadEmail', e.target.value)} required /></Field>
                </div>
                <RadioGroup label="Show up?" required options={[{value:'live',label:'Live Call'},{value:'noshow',label:'No Show'}]} value={form.showUp} onChange={v => updateForm('showUp', v)} />
                {form.showUp === 'live' && (
                  <>
                    <RadioGroup label="Qualified triage?" required options={[{value:'yes',label:'Yes'},{value:'no',label:'No'}]} value={form.qualified} onChange={v => updateForm('qualified', v)} />
                    <RadioGroup label="Booked in for sales call?" required options={[{value:'yes',label:'Yes'},{value:'no',label:'No'}]} value={form.bookedForSC} onChange={v => updateForm('bookedForSC', v)} />
                    <StarRating label="Lead Quality" value={form.leadQuality} onChange={v => updateForm('leadQuality', v)} low="DQ" high="Super qualified" />
                  </>
                )}
                <div className="flex items-start gap-3 p-3 bg-brand-darker rounded-lg border border-brand-slate/20">
                  <input type="checkbox" checked={form.ghlUpdated} onChange={e => updateForm('ghlUpdated', e.target.checked)}
                    className="mt-0.5 w-4 h-4 rounded border-brand-slate/50 accent-brand-gold" />
                  <div>
                    <p className="text-sm text-white font-medium">I submitted call notes in GHL and moved the lead to the relevant pipeline stage</p>
                    <p className="text-xs text-brand-muted mt-0.5">Confirm you've updated GoHighLevel before submitting.</p>
                  </div>
                </div>
                <Field label="Call Recording Link"><input className="input-field" value={form.callRecording} onChange={e => updateForm('callRecording', e.target.value)} placeholder="https://..." /></Field>
              </>
            )}

            {/* ========== CLOSER FORM ========== */}
            {role === 'closer' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <Field label="Lead Name" required><input className="input-field" value={form.leadName} onChange={e => updateForm('leadName', e.target.value)} required /></Field>
                  <Field label="Lead Email" required><input type="email" className="input-field" value={form.leadEmail} onChange={e => updateForm('leadEmail', e.target.value)} required /></Field>
                </div>
                <RadioGroup label="Show up?" required options={[{value:'live',label:'Live Call'},{value:'noshow',label:'No Show'}]} value={form.showUp} onChange={v => updateForm('showUp', v)} />
                {form.showUp === 'live' && (
                  <>
                    <RadioGroup label="Closed?" required options={[{value:'yes',label:'Yes'},{value:'no',label:'No'}]} value={form.closed} onChange={v => { updateForm('closed', v); updateForm('paymentMethod', ''); updateForm('paymentType', ''); }} />
                    {form.closed === 'yes' && (
                      <>
                        {/* Step 1: Payment Method */}
                        <RadioGroup label="Payment method?" required options={[{value:'fanbasis',label:'🟢 FanBasis'},{value:'stripe',label:'💳 Stripe'},{value:'wire',label:'🏦 Wire Transfer'}]} value={form.paymentMethod} onChange={v => { updateForm('paymentMethod', v); updateForm('paymentType', ''); }} />

                        {/* Step 2: If FanBasis or Stripe → PIF or Split? (same auto-pull flow) */}
                        {(form.paymentMethod === 'fanbasis' || form.paymentMethod === 'stripe') && (
                          <>
                            <RadioGroup label="Payment type?" required options={[{value:'pif',label:'PIF (Paid in Full)'},{value:'split',label:'Split / Deposit'}]} value={form.paymentType} onChange={v => updateForm('paymentType', v)} />

                            {/* PIF via Stripe — auto-pulled but allow manual override */}
                            {form.paymentType === 'pif' && (
                              <>
                                <Field label={`Total Deal Size (optional — auto-pulled from ${form.paymentMethod === 'fanbasis' ? 'FanBasis' : 'Stripe'} if left empty)`}>
                                  <input type="number" min="0" className="input-field" value={form.totalDealSize} onChange={e => updateForm('totalDealSize', e.target.value)} placeholder={`$ leave empty if ${form.paymentMethod === 'fanbasis' ? 'FanBasis' : 'Stripe'} handles it`} />
                                </Field>
                                <div className="bg-emerald-900/20 border border-emerald-600/30 rounded-lg p-4">
                                  <p className="text-sm font-medium text-emerald-400 mb-1">💰 Cash auto-pulled from {form.paymentMethod === 'fanbasis' ? 'FanBasis' : 'Stripe'}</p>
                                  <p className="text-xs text-emerald-400/70">Cash collected will be imported automatically. Enter deal size above if payment came through PayPal or another channel.</p>
                                </div>
                              </>
                            )}

                            {/* Split via Stripe — deal size + payment schedule */}
                            {form.paymentType === 'split' && (
                              <>
                                <Field label="Total Deal Size (full contract value)" required>
                                  <input type="number" min="0" className="input-field" value={form.totalDealSize} onChange={e => updateForm('totalDealSize', e.target.value)} placeholder="$ total contract" required />
                                </Field>
                                <Field label="Payment schedule details">
                                  <textarea className="input-field min-h-[60px]" value={form.paymentDetails} onChange={e => updateForm('paymentDetails', e.target.value)} placeholder='e.g. "$2,000 × 3 every 30 days"' />
                                </Field>
                                <div className="bg-emerald-900/20 border border-emerald-600/30 rounded-lg p-3">
                                  <p className="text-xs text-emerald-400">💰 First payment and future recurring payments will be auto-tracked from {form.paymentMethod === 'fanbasis' ? 'FanBasis' : 'Stripe'}.</p>
                                </div>
                              </>
                            )}
                          </>
                        )}

                        {/* Step 2: If Wire → deal size + wire amount */}
                        {form.paymentMethod === 'wire' && (
                          <>
                            <div className="grid grid-cols-2 gap-3">
                              <Field label="Total Deal Size" required>
                                <input type="number" min="0" className="input-field" value={form.totalDealSize} onChange={e => updateForm('totalDealSize', e.target.value)} placeholder="$" required />
                              </Field>
                              <Field label="Wire Amount Received" required>
                                <input type="number" min="0" className="input-field" value={form.cashCollected} onChange={e => updateForm('cashCollected', e.target.value)} placeholder="$" required />
                              </Field>
                            </div>
                            <Field label="Payment details">
                              <textarea className="input-field min-h-[60px]" value={form.paymentDetails} onChange={e => updateForm('paymentDetails', e.target.value)} placeholder='e.g. "PIF wire" or "$2,000 × 3 monthly wire"' />
                            </Field>
                          </>
                        )}
                      </>
                    )}
                    <StarRating label="Lead Quality" value={form.leadQuality} onChange={v => updateForm('leadQuality', v)} />
                    <div className="flex items-start gap-3 p-3 bg-brand-darker rounded-lg border border-brand-slate/20">
                      <input type="checkbox" checked={form.ghlUpdated} onChange={e => updateForm('ghlUpdated', e.target.checked)}
                        className="mt-0.5 w-4 h-4 rounded border-brand-slate/50 accent-brand-gold" />
                      <div>
                        <p className="text-sm text-white font-medium">I submitted call notes in GHL and moved the lead to the relevant pipeline stage</p>
                        <p className="text-xs text-brand-muted mt-0.5">Confirm you've updated GoHighLevel before submitting.</p>
                      </div>
                    </div>
                    <StarRating label="Rate your Discovery" value={form.discoveryRating} onChange={v => updateForm('discoveryRating', v)} />
                    <StarRating label="Rate your Pitch" value={form.pitchRating} onChange={v => updateForm('pitchRating', v)} />
                    <StarRating label="Rate your Objection Handling" value={form.objectionRating} onChange={v => updateForm('objectionRating', v)} />
                    <Field label="Performance notes"><textarea className="input-field min-h-[60px]" value={form.performanceNotes} onChange={e => updateForm('performanceNotes', e.target.value)} placeholder="What went well? What to improve?" /></Field>
                    <Field label="Call Recording Link"><input className="input-field" value={form.callRecording} onChange={e => updateForm('callRecording', e.target.value)} placeholder="https://..." /></Field>
                  </>
                )}
              </>
            )}

            {/* ===== CALL TRACKER FORM ===== */}
            {role === 'call_tracker' && (
              <>
                <Field label="Date" required>
                  <input type="date" className="input-field" value={form.date} onChange={e => updateForm('date', e.target.value)} required />
                </Field>
                <div className="bg-brand-darker border border-brand-slate/30 rounded-xl p-4 mb-2">
                  <p className="text-sm font-semibold text-white mb-3">📞 Calls Booked by Source</p>
                  <p className="text-xs text-brand-muted mb-4">Enter the number of calls booked today from each source. Leave at 0 if none.</p>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Workshop (Organic)">
                      <input type="number" min="0" className="input-field" value={form.workshopOrganic} onChange={e => updateForm('workshopOrganic', e.target.value)} placeholder="0" />
                    </Field>
                    <Field label="Workshop (Ads)">
                      <input type="number" min="0" className="input-field" value={form.workshopAds} onChange={e => updateForm('workshopAds', e.target.value)} placeholder="0" />
                    </Field>
                    <Field label="Audit Ads">
                      <input type="number" min="0" className="input-field" value={form.auditAds} onChange={e => updateForm('auditAds', e.target.value)} placeholder="0" />
                    </Field>
                    <Field label="Link in Bio">
                      <input type="number" min="0" className="input-field" value={form.linkInBio} onChange={e => updateForm('linkInBio', e.target.value)} placeholder="0" />
                    </Field>
                    <Field label="YouTube">
                      <input type="number" min="0" className="input-field" value={form.youtube} onChange={e => updateForm('youtube', e.target.value)} placeholder="0" />
                    </Field>
                    <Field label="Email">
                      <input type="number" min="0" className="input-field" value={form.email} onChange={e => updateForm('email', e.target.value)} placeholder="0" />
                    </Field>
                    <Field label="LinkedIn Outbound">
                      <input type="number" min="0" className="input-field" value={form.linkedinOutbound} onChange={e => updateForm('linkedinOutbound', e.target.value)} placeholder="0" />
                    </Field>
                    <Field label="Referral">
                      <input type="number" min="0" className="input-field" value={form.referral} onChange={e => updateForm('referral', e.target.value)} placeholder="0" />
                    </Field>
                  </div>
                </div>
                <Field label="Notes (optional)">
                  <textarea className="input-field min-h-[60px]" value={form.notes} onChange={e => updateForm('notes', e.target.value)} placeholder="Anything notable about today's bookings?" />
                </Field>
              </>
            )}

            {/* ========== PHONE SETTER FORM ========== */}
            {role === 'phone_setter' && (
              <>
                <Field label="Win of the Day 🏆">
                  <input className="input-field" value={form.winOfDay} onChange={e => updateForm('winOfDay', e.target.value)} placeholder="Biggest win today?" />
                </Field>
                <Field label="Hours Worked">
                  <input className="input-field" value={form.hoursWorked} onChange={e => updateForm('hoursWorked', e.target.value)} placeholder="e.g. 9am - 5pm" />
                </Field>

                {/* Call Activity */}
                <div className="bg-brand-darker border border-brand-slate/30 rounded-xl p-4 mb-2 mt-2">
                  <p className="text-sm font-semibold text-white mb-1">📞 Call Activity</p>
                  <p className="text-xs text-brand-muted mb-4">Total calls made and their outcomes.</p>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Number of Dials" required>
                      <input type="number" min="0" className="input-field" value={form.dials} onChange={e => updateForm('dials', e.target.value)} placeholder="0" required />
                    </Field>
                    <Field label="No Answers" required>
                      <input type="number" min="0" className="input-field" value={form.noAnswers} onChange={e => updateForm('noAnswers', e.target.value)} placeholder="0" required />
                    </Field>
                    <Field label="Qualified Conversations" required>
                      <input type="number" min="0" className="input-field" value={form.qualifiedConvos} onChange={e => updateForm('qualifiedConvos', e.target.value)} placeholder="0" required />
                    </Field>
                    <Field label="Unqualified Leads" required>
                      <input type="number" min="0" className="input-field" value={form.unqualifiedLeads} onChange={e => updateForm('unqualifiedLeads', e.target.value)} placeholder="0" required />
                    </Field>
                  </div>
                </div>

                {/* Bookings */}
                <div className="bg-brand-darker border border-brand-slate/30 rounded-xl p-4 mb-2">
                  <p className="text-sm font-semibold text-white mb-1">📅 Calls Booked</p>
                  <p className="text-xs text-brand-muted mb-4">TC = Triage Call, SC = Sales Call. Split by source.</p>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="TC Booked (Workshop)">
                      <input type="number" min="0" className="input-field" value={form.tcBookedWorkshop} onChange={e => updateForm('tcBookedWorkshop', e.target.value)} placeholder="0" />
                    </Field>
                    <Field label="TC Booked (Pipeline)">
                      <input type="number" min="0" className="input-field" value={form.tcBookedPipeline} onChange={e => updateForm('tcBookedPipeline', e.target.value)} placeholder="0" />
                    </Field>
                    <Field label="SC Booked (Workshop)">
                      <input type="number" min="0" className="input-field" value={form.scBookedWorkshop} onChange={e => updateForm('scBookedWorkshop', e.target.value)} placeholder="0" />
                    </Field>
                    <Field label="SC Booked (Other)">
                      <input type="number" min="0" className="input-field" value={form.scBooked} onChange={e => updateForm('scBooked', e.target.value)} placeholder="0" />
                    </Field>
                  </div>
                </div>

                {/* Follow-Ups */}
                <div className="bg-brand-darker border border-brand-slate/30 rounded-xl p-4 mb-2">
                  <p className="text-sm font-semibold text-white mb-1">🔁 Follow-Ups</p>
                  <p className="text-xs text-brand-muted mb-4">Follow-up call volume and conversions.</p>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Follow-Ups Called" required>
                      <input type="number" min="0" className="input-field" value={form.followUpsCalled} onChange={e => updateForm('followUpsCalled', e.target.value)} placeholder="0" required />
                    </Field>
                    <div className="hidden md:block" />
                    <Field label="TCs Booked from Follow-Ups">
                      <input type="number" min="0" className="input-field" value={form.tcFromFollowUps} onChange={e => updateForm('tcFromFollowUps', e.target.value)} placeholder="0" />
                    </Field>
                    <Field label="SCs Booked from Follow-Ups">
                      <input type="number" min="0" className="input-field" value={form.scFromFollowUps} onChange={e => updateForm('scFromFollowUps', e.target.value)} placeholder="0" />
                    </Field>
                  </div>
                </div>

                {/* Disposition */}
                <div className="bg-brand-darker border border-brand-slate/30 rounded-xl p-4 mb-2">
                  <p className="text-sm font-semibold text-white mb-1">🏷️ Dispositions</p>
                  <p className="text-xs text-brand-muted mb-4">Other call outcomes.</p>
                  <div className="grid grid-cols-2 gap-3">
                    <Field label="Not Interested">
                      <input type="number" min="0" className="input-field" value={form.notInterested} onChange={e => updateForm('notInterested', e.target.value)} placeholder="0" />
                    </Field>
                    <Field label="Call-Back Requests">
                      <input type="number" min="0" className="input-field" value={form.callBackRequests} onChange={e => updateForm('callBackRequests', e.target.value)} placeholder="0" />
                    </Field>
                  </div>
                </div>

                <Field label="Notes (optional)">
                  <textarea className="input-field min-h-[60px]" value={form.notes} onChange={e => updateForm('notes', e.target.value)} placeholder="Anything notable about today's calls?" />
                </Field>
              </>
            )}

            <button type="submit" className="btn-gold w-full mt-4 text-sm">Submit Report</button>
          </div>
        </form>
      )}
    </div>
  );
}
