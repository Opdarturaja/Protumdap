(() => {
  const fillStep1 = async () => {
    try {
      const txt = await navigator.clipboard.readText();
      if (!txt || !txt.trim()) {
        return alert('ক্লিপবোর্ড ফাঁকা! আগে step1 স্ক্যানার থেকে NID স্ক্যান/কপি করুন।');
      }

      const d = JSON.parse(txt);
      if (!d.__dssStep1) {
        return alert('ভুল ফরম্যাট! আগে step1.html পেজ থেকে তথ্য কপি করুন।');
      }

      const nativeSetter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set;
      const setVal = (el, val) => {
        if (!el || !val) return;
        el.focus();
        nativeSetter.call(el, val);
        el.dispatchEvent(new Event('input', { bubbles: true }));
        el.dispatchEvent(new Event('change', { bubbles: true }));
        el.blur();
      };

      const inputs = Array.from(document.querySelectorAll('input')).filter(e =>
        !['hidden', 'radio', 'checkbox', 'submit', 'button', 'file'].includes(e.type) &&
        !e.readOnly &&
        e.offsetWidth > 40
      );

      // যাচাইকরণ পেজের ৪টি টেক্সট ঘর: [0]=বাংলা নাম, [1]=ইংরেজি নাম, [2]=NID, [3]=জন্ম তারিখ
      if (inputs.length >= 4) {
        setVal(inputs[0], d.nameBn);
        setVal(inputs[1], d.nameEn);
        setVal(inputs[2], d.nid);
        setVal(inputs[3], d.dob);
      }

      // লিঙ্গ (নারী / পুরুষ) সিলেক্ট করা
      const sel = Array.from(document.querySelectorAll('select, .v-select, .v-input__slot, [role="combobox"]')).find(e =>
        (e.innerText || '').match(/নারী|পুরুষ|লিঙ্গ/)
      );
      if (sel && d.gender) {
        if (sel.tagName === 'SELECT') {
          const opt = Array.from(sel.options).find(o => o.text.trim() === d.gender);
          if (opt) {
            sel.value = opt.value;
            sel.dispatchEvent(new Event('change', { bubbles: true }));
          }
        } else {
          sel.click();
          setTimeout(() => {
            const match = Array.from(document.querySelectorAll('.v-list-item, .v-list-item__title, li, option')).find(x =>
              (x.innerText || '').trim() === d.gender
            );
            if (match) match.click();
          }, 200);
        }
      }
    } catch (e) {
      alert('অনুমতি দিন (Allow): ' + e.message);
    }
  };

  if (!document.hasFocus()) {
    const old = document.getElementById('dss1-tap-btn');
    if (old) old.remove();
    const btn = document.createElement('button');
    btn.id = 'dss1-tap-btn';
    btn.innerText = '⚡ এখানে ট্যাপ করে যাচাইকরণ পূরণ করুন';
    Object.assign(btn.style, {
      position: 'fixed', top: '20px', left: '50%', transform: 'translateX(-50%)',
      zIndex: '999999', background: '#059669', color: '#fff', border: '3px solid #fff',
      padding: '16px 26px', borderRadius: '12px', fontSize: '18px', fontWeight: 'bold',
      boxShadow: '0 6px 20px rgba(0,0,0,0.4)', cursor: 'pointer'
    });
    btn.onclick = () => { btn.remove(); fillStep1(); };
    document.body.appendChild(btn);
  } else {
    fillStep1();
  }
})();
