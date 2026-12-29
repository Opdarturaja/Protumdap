(() => {
  const runAutoFill = async () => {
    try {
      const txt = await navigator.clipboard.readText();
      if (!txt || !txt.trim()) {
        return alert('ক্লিপবোর্ড ফাঁকা! আগে GitHub স্ক্যানার থেকে তথ্য কপি করুন।');
      }

      let data;
      try {
        data = JSON.parse(txt);
      } catch (err) {
        return alert('সঠিক তথ্য কপি হয়নি! আগে GitHub স্ক্যানার থেকে স্ক্যান/কপি বাটনে ট্যাপ করুন।');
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

      const selectGender = (el, gender, delay = 0) => {
        if (!el || !gender) return;
        if (el.tagName === 'SELECT') {
          const opt = Array.from(el.options).find(o => o.text.trim() === gender);
          if (opt) {
            el.value = opt.value;
            el.dispatchEvent(new Event('change', { bubbles: true }));
          }
        } else {
          setTimeout(() => {
            el.click();
            setTimeout(() => {
              const match = Array.from(document.querySelectorAll('.v-list-item, .v-list-item__title, li, option')).find(x =>
                (x.innerText || '').trim() === gender
              );
              if (match) match.click();
            }, 220);
          }, delay);
        }
      };

      // পেজের সব টাইপ করার যোগ্য আসল ইনপুট বের করা (রেডিও/লুকানো/ড্রপডাউন বাদ দিয়ে)
      const allInputs = Array.from(document.querySelectorAll('input')).filter(e =>
        !['hidden', 'radio', 'checkbox', 'submit', 'button', 'file'].includes(e.type) &&
        !e.readOnly &&
        e.getAttribute('aria-haspopup') !== 'listbox' &&
        e.offsetWidth > 40
      );

      // চেক করা: এটি কি ১ম ধাপের (যাচাইকরণ) ডেটা অথবা যাচাইকরণ পেজ?
      const isStep1Page = (document.body.innerText || '').includes('যাচাইকরণ') && !/সদস্য\s*-\s*(২|2)/.test(document.body.innerText || '');

      if (data.__dssStep1 || (isStep1Page && Array.isArray(data.members) && data.members.length > 0)) {
        const d = data.__dssStep1 ? data : data.members[0];

        // যাচাইকরণ পেজের ৪টি ইনপুট: [0]=বাংলা নাম, [1]=ইংরেজি নাম, [2]=NID, [3]=জন্ম তারিখ
        if (allInputs.length >= 4) {
          setVal(allInputs[0], d.nameBn);
          setVal(allInputs[1], d.nameEn);
          setVal(allInputs[2], d.nid);
          setVal(allInputs[3], d.dob);
        }

        const sel = Array.from(document.querySelectorAll('select, .v-select, .v-input__slot, [role="combobox"]')).find(e =>
          (e.innerText || '').match(/নারী|পুরুষ|লিঙ্গ/)
        );
        selectGender(sel, d.gender, 0);
        return;
      }

      // ২য় ধাপ: একাধিক সদস্য (সদস্য ২ থেকে ১০ পর্যন্ত)
      if (!data.__dssMulti || !Array.isArray(data.members) || data.members.length === 0) {
        return alert('আগে GitHub সাইট থেকে সদস্যদের তথ্য কপি করুন!');
      }

      const list = data.members.slice(0, 9);
      let startIndices = [];
      allInputs.forEach((inp, idx) => {
        let p = inp.parentElement;
        let combinedText = '';
        for (let k = 0; k < 4 && p; k++) {
          combinedText += ' ' + (p.innerText || '');
          p = p.parentElement;
        }
        if (combinedText.includes('সম্পূর্ণ নাম বাংলা')) {
          if (startIndices.length === 0 || idx - startIndices[startIndices.length - 1] >= 4) {
            startIndices.push(idx);
          }
        }
      });

      if (startIndices.length === 0 && allInputs.length >= 6) {
        for (let idx = 0; idx < allInputs.length; idx += 7) {
          startIndices.push(idx);
        }
      }

      const emptyStarts = startIndices.filter(idx => (allInputs[idx]?.value || '').trim().length === 0);
      const targetStarts = emptyStarts.length > 0 ? emptyStarts : startIndices.slice(1);
      const allDropdowns = Array.from(document.querySelectorAll('select, .v-select, .v-input__slot, [role="combobox"]')).filter(e => e.offsetWidth > 40);

      list.forEach((m, i) => {
        const sIdx = targetStarts[i];
        if (sIdx === undefined) return;

        setVal(allInputs[sIdx], m.nameBn);
        setVal(allInputs[sIdx + 1], m.nameEn);
        setVal(allInputs[sIdx + 2], m.fatherBn);
        setVal(allInputs[sIdx + 3], m.motherBn);
        setVal(allInputs[sIdx + 4], m.dob);
        setVal(allInputs[sIdx + 5], m.nid);

        const memberPos = startIndices.indexOf(sIdx);
        const genderBox = allDropdowns.filter(d => (d.innerText || '').includes('লিঙ্গ') || d.tagName === 'SELECT')[memberPos];
        selectGender(genderBox, m.gender, i * 450);
      });
    } catch (e) {
      alert('অনুমতি দিন (Allow): ' + e.message);
    }
  };

  // ট্যাবলেটে Address Bar থেকে চালালে ফোকাস সমস্যা এড়াতে বড় বাটন দেখাবে
  if (!document.hasFocus()) {
    const old = document.getElementById('dss-tap-btn');
    if (old) old.remove();
    const btn = document.createElement('button');
    btn.id = 'dss-tap-btn';
    btn.innerText = '⚡ এখানে ট্যাপ করে ফর্ম পূরণ করুন';
    Object.assign(btn.style, {
      position: 'fixed', top: '20px', left: '50%', transform: 'translateX(-50%)',
      zIndex: '999999', background: '#059669', color: '#fff', border: '3px solid #fff',
      padding: '16px 26px', borderRadius: '12px', fontSize: '18px', fontWeight: 'bold',
      boxShadow: '0 6px 20px rgba(0,0,0,0.4)', cursor: 'pointer'
    });
    btn.onclick = () => { btn.remove(); runAutoFill(); };
    document.body.appendChild(btn);
  } else {
    runAutoFill();
  }
})();
