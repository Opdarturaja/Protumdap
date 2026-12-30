(() => {
  const fillStep1 = async () => {
    try {
      const txt = await navigator.clipboard.readText();
      if (!txt || !txt.trim()) {
        return alert('ক্লিপবোর্ড ফাঁকা! আগে স্ক্যানার পেজ থেকে NID স্ক্যান বা কপি করুন।');
      }

      if (txt.trim().startsWith('javascript:')) {
        return alert('আপনার ক্লিপবোর্ডে এখনো বুকমার্ক কোডটি কপি করা আছে! আগে স্ক্যানার পেজে গিয়ে NID স্ক্যান করে "তথ্য কপি করুন" বাটনে চাপ দিন।');
      }

      const d = JSON.parse(txt);
      if (!d.__dssStep1) {
        return alert('ভুল তথ্য কপি হয়েছে! আগে Protumdap স্ক্যানার পেজ থেকে NID স্ক্যান করে কপি করুন।');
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

      if (inputs.length >= 4) {
        setVal(inputs[0], d.nameBn);
        setVal(inputs[1], d.nameEn);
        setVal(inputs[2], d.nid);
        setVal(inputs[3], d.dob);
      }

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

      // পিতা, মাতার নাম ও ঠিকানা আলাদা আলাদা অটো-কপি + এক-ট্যাপ কপি বক্স
      const extraItems = [
        { label: 'পিতা (বাংলা)', val: d.fatherBn },
        { label: 'পিতা (ইংরেজি)', val: d.fatherEn },
        { label: 'মাতা (বাংলা)', val: d.motherBn },
        { label: 'মাতা (ইংরেজি)', val: d.motherEn },
        { label: 'ঠিকানা (বাংলা)', val: d.addressBn }
      ].filter(x => x.val && x.val.trim().length > 0);

      if (extraItems.length > 0) {
        extraItems.forEach((item, idx) => {
          setTimeout(() => {
            navigator.clipboard.writeText(item.val).catch(() => {});
          }, idx * 450);
        });

        const oldBox = document.getElementById('dss1-extra-box');
        if (oldBox) oldBox.remove();

        const box = document.createElement('div');
        box.id = 'dss1-extra-box';
        Object.assign(box.style, {
          position: 'fixed', bottom: '16px', right: '16px', zIndex: '999999',
          background: '#111827', color: '#fff', padding: '10px', borderRadius: '12px',
          boxShadow: '0 6px 20px rgba(0,0,0,0.45)', maxWidth: '300px', fontSize: '12px',
          fontFamily: "'Segoe UI', sans-serif"
        });

        box.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;font-weight:bold;">
            <span>📋 পিতা, মাতা ও ঠিকানা</span>
            <button id="dss1-extra-close" style="background:#dc2626;color:#fff;border:none;border-radius:6px;padding:2px 7px;cursor:pointer;font-weight:bold;">×</button>
          </div>
          ${extraItems.map(it => `
            <div style="display:flex;justify-content:space-between;align-items:center;gap:6px;margin-top:5px;background:#1f2937;padding:5px 7px;border-radius:8px;">
              <div style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
                <div style="font-size:10px;color:#93c5fd;">${it.label}</div>
                <div style="font-size:12px;">${it.val}</div>
              </div>
              <button class="dss1-copy-one" data-val="${it.val.replace(/"/g, '"')}" style="background:#059669;color:#fff;border:none;border-radius:6px;padding:5px 9px;cursor:pointer;font-size:11px;font-weight:bold;">কপি</button>
            </div>
          `).join('')}
        `;

        document.body.appendChild(box);
        document.getElementById('dss1-extra-close').onclick = () => box.remove();
        box.querySelectorAll('.dss1-copy-one').forEach(btn => {
          btn.onclick = () => {
            navigator.clipboard.writeText(btn.getAttribute('data-val')).then(() => {
              const prev = btn.innerText;
              btn.innerText = '✓';
              btn.style.background = '#2563eb';
              setTimeout(() => { btn.innerText = prev; btn.style.background = '#059669'; }, 900);
            }).catch(() => {});
          };
        });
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
