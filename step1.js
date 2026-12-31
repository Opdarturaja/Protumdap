(() => {
  const fillStep1 = async () => {
    try {
      const txt = await navigator.clipboard.readText();
      if (!txt || !txt.trim()) {
        return alert('ক্লিপবোর্ড ফাঁকা! আগে স্ক্যানার পেজ থেকে NID স্ক্যান বা কপি করুন।');
      }

      if (txt.trim().startsWith('javascript:')) {
        return alert('আগে স্ক্যানার পেজে গিয়ে NID স্ক্যান করে "তথ্য কপি করুন" বাটনে চাপ দিন।');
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
        e.getAttribute('aria-haspopup') !== 'listbox' &&
        e.offsetWidth > 40
      );

      // যাচাইকরণ পেজের ৪টি প্রধান ঘর পূরণ
      if (inputs.length >= 4) {
        setVal(inputs[0], d.nameBn);
        setVal(inputs[1], d.nameEn);
        setVal(inputs[2], d.nid);
        setVal(inputs[3], d.dob);
      }

      // Vuetify 2 v-select থেকে লিঙ্গ সিলেক্ট করা
      const genderContainer = Array.from(document.querySelectorAll('.v-select')).find(el => {
        const prevLabel = el.parentElement?.querySelector('label');
        return prevLabel && (prevLabel.innerText || '').trim().includes('লিঙ্গ');
      });

      if (genderContainer && d.gender) {
        const isFemale = /নারী|মহিলা|female/i.test(d.gender);
        const matchFn = (t) => isFemale ? /নারী|মহিলা|female/i.test(t) : /পুরুষ|male/i.test(t);
        const currentSel = genderContainer.querySelector('.v-select__selection');
        if (!currentSel || !matchFn((currentSel.innerText || '').trim())) {
          const trigger = genderContainer.querySelector('div[role="button"].v-input__slot') || genderContainer.querySelector('.v-input__slot') || genderContainer;
          trigger.click();
          setTimeout(() => {
            const menuId = trigger.getAttribute('aria-owns');
            const scope = menuId ? document.getElementById(menuId) : document;
            let opts = Array.from((scope || document).querySelectorAll('.v-list-item, [role="option"]'));
            if (opts.length === 0) {
              opts = Array.from(document.querySelectorAll('.v-menu__content.menuable__content__active .v-list-item, .v-list-item'));
            }
            const match = opts.find(o => o.offsetWidth > 0 && matchFn((o.innerText || '').trim()));
            if (match) match.click();
          }, 250);
        }
      }

      // পিতা, মাতা (বাংলা ও ইংরেজি) ও ঠিকানা (বাংলা) আলাদা আলাদা অটো-কপি
      const extraValues = [
        d.fatherBn,
        d.fatherEn,
        d.motherBn,
        d.motherEn,
        d.addressBn
      ].filter(v => v && String(v).trim().length > 0).map(v => String(v).trim());

      extraValues.forEach((val, idx) => {
        setTimeout(() => {
          navigator.clipboard.writeText(val).catch(() => {});
        }, idx * 450);
      });

    } catch (e) {
      // যদি 'Document is not focused' এরর হয়, তবে এরর না দেখিয়ে পরের ১টি ট্যাপে অটো-রান হবে
      if (String(e.message || e).toLowerCase().includes('not focused')) {
        const runOnce = () => {
          document.removeEventListener('pointerdown', runOnce, true);
          fillStep1();
        };
        document.addEventListener('pointerdown', runOnce, true);
        return;
      }
      alert('এরর: ' + e.message);
    }
  };

  if (!document.hasFocus()) {
    const runOnce = () => {
      document.removeEventListener('pointerdown', runOnce, true);
      fillStep1();
    };
    document.addEventListener('pointerdown', runOnce, true);
  } else {
    fillStep1();
  }
})();
