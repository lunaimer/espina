// =========================================
// Scrollspy (Kaydırmaya Bağlı Aktif Menü)
// =========================================
document.addEventListener('DOMContentLoaded', () => {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.desktop-links a');

    if (sections.length > 0 && navLinks.length > 0) {
        window.addEventListener('scroll', () => {
            let current = '';
            const scrollY = window.pageYOffset;

            sections.forEach(section => {
                const sectionTop = section.offsetTop;
                const sectionHeight = section.clientHeight;
                // Ekranın üst kısmından itibaren 200px pay bırakıyoruz
                if (scrollY >= (sectionTop - 200)) {
                    current = section.getAttribute('id');
                }
            });

            navLinks.forEach(link => {
                link.classList.remove('active');
                if (link.getAttribute('href') === `#${current}`) {
                    link.classList.add('active');
                }
            });
        });
    }
});

// -----------------------------------------
// 2) STICKY NAVBAR
// -----------------------------------------
const navbar = document.querySelector('.navbar');
if (navbar) {
  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 50);
  });
}

// =========================================
// Mobil Menü Aç / Kapat
// =========================================
document.addEventListener('DOMContentLoaded', () => {
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenuClose = document.getElementById('mobile-menu-close');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileLinks = document.querySelectorAll('.mobile-menu-links a');

    if (mobileMenuBtn && mobileMenu) {
        // Menüyü Aç
        mobileMenuBtn.addEventListener('click', () => {
            mobileMenu.classList.add('active');
            document.body.style.overflow = 'hidden'; // Arka planın kaymasını engelle
        });

        // Menüyü Kapat (X butonu)
        mobileMenuClose.addEventListener('click', () => {
            mobileMenu.classList.remove('active');
            document.body.style.overflow = '';
        });

        // Bir linke tıklandığında menüyü kapat
        mobileLinks.forEach(link => {
            link.addEventListener('click', () => {
                mobileMenu.classList.remove('active');
                document.body.style.overflow = '';
            });
        });
    }
});

// -----------------------------------------
// 3) GSAP ANİMASYONLARI
// -----------------------------------------
document.addEventListener("DOMContentLoaded", () => {
  if (typeof gsap === 'undefined') return;
  if (typeof ScrollTrigger !== 'undefined') gsap.registerPlugin(ScrollTrigger);

  // Hero giriş animasyonu (Aynı kalıyor)
  const heroTitle = document.querySelector('.hero-title');
  if (heroTitle) {
    const tl = gsap.timeline();
    tl.from('.hero-title .block', {
      y: 100, opacity: 0, duration: 1.2, stagger: 0.2, ease: 'power4.out', delay: 0.2,
    }).fromTo('.hero .fade-up', 
      { y: 30, opacity: 0 }, 
      { y: 0, opacity: 1, duration: 1, stagger: 0.1, ease: 'power3.out' }, 
      '-=0.8'
    );
  }

  // DİĞER BÖLÜMLER İÇİN ANİMASYON
  const fadeElements = gsap.utils.toArray('.fade-up');
  
  fadeElements.forEach((el) => {
    // Hero içindekileri atla
    if (el.closest('.hero')) return; 

    // Başlangıçta görünmez yap
    gsap.set(el, { opacity: 0, y: 40 });

    // Görselin bulunduğu en yakın bölümü (section) bul
    const parentSection = el.closest('section') || el;

    ScrollTrigger.create({
      trigger: parentSection, // Elemanın kendisi yerine, ait olduğu bölümü tetikleyici yap
      start: "top 80%",       // Bölümün üst kısmı ekranın %80'ine geldiğinde başlat
      once: true,             // Sadece bir kez çalışsın (yukarı çıkınca kaybolmasın)
      onEnter: () => {
        gsap.to(el, {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'power2.out',
          // Eleman göründükten sonra tarayıcıya "ben buradayım" der
          onComplete: () => {
             el.style.transform = 'none';
          }
        });
      }
    });
  });

  // Resimler yüklendiğinde sayfa boyu değişeceği için tetikleyici noktalarını güncelle
  window.addEventListener('load', () => {
    if (typeof ScrollTrigger !== 'undefined') {
      ScrollTrigger.refresh();
    }
  });

  // Sekme değişimi vs. gibi durumlarda tekrar güncelle
  window.addEventListener('resize', () => {
    if (typeof ScrollTrigger !== 'undefined') {
      ScrollTrigger.refresh();
    }
  });

  // Hero glow parallax
  const heroGlow = document.querySelector('.hero-glow');
  if (heroGlow) {
    gsap.to('.hero-glow', {
      scrollTrigger: {
        trigger: '#hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
      y: 150,
      opacity: 0,
      scale: 1.2,
    });
  }
});

// =========================================
// ŞUBELERİMİZ INTERACTIVE SLIDER (Optimizasyonlu)
// =========================================
document.addEventListener('DOMContentLoaded', () => {
    const track = document.getElementById('branches-track');
    const cards = document.querySelectorAll('.branch-card');
    const prevBtn = document.getElementById('branch-prev');
    const nextBtn = document.getElementById('branch-next');
    const counter = document.getElementById('branch-counter');

    if (!track || cards.length === 0) return;

    let currentIndex = 0;
    const totalCards = cards.length;
    let isProgrammaticScroll = false; // Çakışmayı önlemek için bayrak

    function updateUI(index) {
        currentIndex = index;
        
        cards.forEach((card, i) => {
            card.classList.toggle('is-active', i === currentIndex);
        });

        if (counter) {
            let currentStr = (currentIndex + 1).toString().padStart(2, '0');
            let totalStr = totalCards.toString().padStart(2, '0');
            counter.textContent = `${currentStr} / ${totalStr}`;
        }
    }

    function scrollToCard(index) {
        const card = cards[index];
        if (!card) return;

        isProgrammaticScroll = true; // Kod tetikledi, scroll dinleyicisini sustur

        // Matematiksel kusursuz merkezleme
        const scrollLeftValue = card.offsetLeft - (track.offsetWidth - card.offsetWidth) / 2;

        track.scrollTo({
            left: scrollLeftValue,
            behavior: 'smooth'
        });

        updateUI(index);

        // Animasyon bittikten sonra kilidi kaldır (Süre 400-500ms idealdir)
        setTimeout(() => {
            isProgrammaticScroll = false;
        }, 500); 
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', () => {
            let nextIndex = (currentIndex + 1) % totalCards;
            scrollToCard(nextIndex);
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener('click', () => {
            let prevIndex = (currentIndex - 1 + totalCards) % totalCards;
            scrollToCard(prevIndex);
        });
    }

    cards.forEach((card, index) => {
        card.addEventListener('click', (e) => {
            if (currentIndex !== index) {
                e.preventDefault(); 
                scrollToCard(index);
            }
        });
    });

    // Mobilde parmakla kaydırma takibi (Optimize edilmiş debounce)
    let scrollTimeout;
    track.addEventListener('scroll', () => {
        if (isProgrammaticScroll) return; // Buton tıklamalarındaki scroll'u yoksay

        clearTimeout(scrollTimeout);
        scrollTimeout = setTimeout(() => {
            const trackCenter = track.scrollLeft + (track.offsetWidth / 2);
            let closestIndex = 0;
            let minDistance = Infinity;

            cards.forEach((card, index) => {
                const cardCenter = card.offsetLeft + (card.offsetWidth / 2);
                const distance = Math.abs(trackCenter - cardCenter);

                if (distance < minDistance) {
                    minDistance = distance;
                    closestIndex = index;
                }
            });

            if (currentIndex !== closestIndex) {
                updateUI(closestIndex);
            }
        }, 100); 
    }, { passive: true });

    // Başlangıç
    updateUI(0);
});

// =========================================
// RANDEVU BÖLÜMÜ MANTIĞI (Görsel Tasarım)
// =========================================
document.addEventListener('DOMContentLoaded', () => {
    const grid = document.getElementById('randevu-grid');
    const submitBtn = document.getElementById('randevu-submit-btn');
    const modal = document.getElementById('randevu-modal');
    const modalCloseBtn = document.getElementById('modal-close-btn');
    const modalConfirmBtn = document.getElementById('modal-confirm-btn');

    if (!grid || !submitBtn) return;

    // Görsellerdeki şubeler ve geçici (placeholder) fotoğraflar
    const branches = [
        { id: 'esenyurt', name: 'Espina Kuaför<br>Esenyurt', img: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&q=80&w=200', link: '' },
        { id: 'ortaca', name: 'Espina Kuaför<br>Ortaca', img: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=200', link: '' },
        { id: 'avcilar', name: 'Espina Kuaför<br>Avcılar', img: 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&q=80&w=200', link: '' },
        { id: 'ottoman', name: 'Espina Kuaför<br>Ottoman', img: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&q=80&w=200', link: '' },
        { id: 'beylikduzu', name: 'Espina Kuaför<br>Beylikdüzü', img: 'https://images.unsplash.com/photo-1600948836101-f9ffda59d250?auto=format&fit=crop&q=80&w=200', link: '' },
        { id: 'sac-makyaj', name: 'Espina Saç & Makyaj', img: 'https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&q=80&w=200', link: '' },
        { id: 'beauty', name: 'Espina Beauty', img: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&q=80&w=800', link: '' },
        { id: 'berber', name: 'Espina Berber', img: 'https://images.unsplash.com/photo-1503951914875-452162b0f3f1?auto=format&fit=crop&q=80&w=200', link: '' }
    ];

    let selectedBranch = null;

    // Butonları Dinamik Oluşturma
    branches.forEach(branch => {
        const btn = document.createElement('button');
        btn.className = 'branch-select-btn';
        btn.dataset.id = branch.id;
        btn.setAttribute('aria-pressed', 'false');

        btn.innerHTML = `
            <div class="branch-thumb">
                <img src="${branch.img}" alt="${branch.name.replace('<br>', ' ')}">
            </div>
            <div class="branch-name">${branch.name}</div>
            <div class="branch-arrow">
                <span class="ph ph-arrow-right"></span>
            </div>
        `;

        btn.addEventListener('click', () => {
            document.querySelectorAll('.branch-select-btn').forEach(b => {
                b.classList.remove('is-selected');
                b.setAttribute('aria-pressed', 'false');
            });

            btn.classList.add('is-selected');
            btn.setAttribute('aria-pressed', 'true');
            selectedBranch = branch;
            submitBtn.disabled = false;
        });

        grid.appendChild(btn);
    });

    // Randevu Al Butonu Tıklama
    submitBtn.addEventListener('click', () => {
        if (!selectedBranch) return;

        if (selectedBranch.link && selectedBranch.link.trim() !== '') {
            window.open(selectedBranch.link, '_blank', 'noopener,noreferrer');
        } else {
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
        }
    });

    // Modal Kapatma İşlemleri
    function closeModal() {
        modal.classList.remove('active');
        document.body.style.overflow = '';
    }

    if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
    if (modalConfirmBtn) modalConfirmBtn.addEventListener('click', closeModal);

    if (modal) {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) closeModal();
        });
    }

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal.classList.contains('active')) {
            closeModal();
        }
    });
});

// =========================================
// İLETİŞİM BÖLÜMÜ MANTIĞI (Bilgi Kartlı Son Revizyon)
// =========================================
document.addEventListener('DOMContentLoaded', () => {
    const branchList = document.getElementById('contact-branch-list');
    const mapIframe = document.getElementById('branch-map');
    
    // Bilgi Paneli Elemanları
    const infoName = document.getElementById('info-branch-name');
    const infoAddress = document.getElementById('info-branch-address');
    const infoPhoneBlock = document.getElementById('info-phone-block');
    const infoPhone = document.getElementById('info-branch-phone');
    const infoWaBlock = document.getElementById('info-wa-block');
    const infoWa = document.getElementById('info-branch-wa');
    const infoInstagramBlock = document.getElementById('info-instagram-block');
    const infoInstagram = document.getElementById('info-branch-instagram');
    const infoActions = document.getElementById('info-actions');
    const infoMapsLink = document.getElementById('info-branch-maps-link');

    if (!branchList) return;

    // --- MERKEZİ VERİ KAYNAĞI ---
    const contactBranches = [
        { 
            id: 'esenyurt', 
            name: 'Espina Kuaför Esenyurt', 
            address: 'Doğan Araslı Blv. Orion Park Evleri, No:149/10 Esenyurt, İstanbul, 34310', 
            phone: '905000000000', 
            whatsapp: '905000000000',
            instagram: 'https://www.instagram.com/espinakuafor.esenyurt/',
            // ORION PARK'IN GERÇEK PLACE ID VEYA CID'İ (Google arama sonucundan)
            mapEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3011.3!2d28.6779465!3d41.0382409!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14caa1262c9db687%3A0x792ae83c159a1c13!2sESP%C4%B0NA%20KUAF%C3%96R%20OR%C4%B0ON!5e0!3m2!1str!2str!4v1700000000000!5m2!1str!2str'
        },
        { 
            id: 'ortaca', 
            name: 'Espina Kuaför Ortaca', 
            address: 'Terzialiler, 296. Sk. No:2, 48600 Ortaca/Muğla', 
            phone: '905000000001', 
            whatsapp: '905000000001',
            instagram: 'https://www.instagram.com/espinakuafor_ortaca/',
            mapEmbed: 'https://maps.google.com/maps?q=Espina%20Kuaf%C3%B6r%20Ortaca&t=&z=16&ie=UTF8&iwloc=B&output=embed'
        },
        { 
            id: 'avcilar', 
            name: 'Espina Kuaför Avcılar', 
            address: 'Merkez Mahallesi Namık Kemal Caddesi No:21, 34315 Avcılar/İstanbul', 
            phone: '905000000002', 
            whatsapp: '905000000002',
            instagram: 'https://www.instagram.com/espinakuaforavcilar/',
            mapEmbed: 'https://maps.google.com/maps?q=40.9826113,28.7232409&t=&z=16&ie=UTF8&iwloc=B&output=embed' 
        },
        { 
            id: 'ottoman', 
            name: 'Espina Kuaför Ottoman', 
            address: 'Merkez Mahallesi Namık Kemal Caddesi No:21, 34315 Avcılar/İstanbul', 
            phone: '905000000003', 
            whatsapp: '905000000003',
            instagram: 'https://www.instagram.com/espinakuafor.ottoman/',
            mapEmbed: 'https://maps.google.com/maps?q=40.9826113,28.7232409&t=&z=16&ie=UTF8&iwloc=B&output=embed'
        },
        { 
            id: 'beylikduzu', 
            name: 'Espina Kuaför Beylikdüzü', 
            address: 'Piri Reis, Nazım Hikmet Blv. Marmara Residence No: 68 A, 34515 Esenyurt/İstanbul', 
            phone: '905000000004', 
            whatsapp: '905000000004',
            instagram: 'https://www.instagram.com/espinakuafor.beylikduzu/',
            mapEmbed: 'https://maps.google.com/maps?q=Espina%20Kuaf%C3%B6r%20Beylikd%C3%BCz%C3%BC&t=&z=16&ie=UTF8&iwloc=B&output=embed' 
        },
        { 
            id: 'sac-makyaj', 
            name: 'Espina Saç & Makyaj', 
            address: 'Merkez Mahallesi Namık Kemal Caddesi No:21, 34315 Avcılar/İstanbul', 
            phone: '905000000005', 
            whatsapp: '905000000005',
            instagram: 'https://www.instagram.com/espinasacmakyaj/',
            // Avcılar ile birebir aynı
            mapEmbed: 'https://maps.google.com/maps?q=40.9826113,28.7232409&t=&z=16&ie=UTF8&iwloc=B&output=embed' 
        },
        { 
            id: 'beauty', 
            name: 'Espina Beauty', 
            address: 'Doğan Araslı Blv. Orion Park Evleri, No:149/10 Esenyurt, İstanbul, 34310', 
            phone: '905000000006', 
            whatsapp: '905000000006',
            instagram: 'https://www.instagram.com/espina.beauty/',
            // SENİN VERDİĞİ BEauty LINKINDEN CID ILE OLUŞTURULMUŞ EMBED LINKI
            mapEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3011.3!2d28.6779465!3d41.0382409!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14caa1262c9db687%3A0x792ae83c159a1c13!2sESP%C4%B0NA%20BEAUTY!5e0!3m2!1str!2str!4v1700000000000!5m2!1str!2str' 
        },
        { 
            id: 'berber', 
            name: 'Espina Berber', 
            address: 'Doğan Araslı Blv. Orion Park Evleri, No:149/10 Esenyurt, İstanbul, 34310', 
            phone: '905000000007', 
            whatsapp: '905000000007',
            instagram: 'https://www.instagram.com/berberespina/',
            mapEmbed: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3011.3!2d28.6779465!3d41.0382409!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x14caa1262c9db687%3A0x792ae83c159a1c13!2sESP%C4%B0NA%20KUAF%C3%96R%20OR%C4%B0ON!5e0!3m2!1str!2str!4v1700000000000!5m2!1str!2str'
        }
    ];

    // Şubeleri Listeye Ekle
    contactBranches.forEach((branch, index) => {
        const btn = document.createElement('button');
        btn.className = 'contact-branch-btn';
        if (index === 0) btn.classList.add('is-active'); 
        btn.innerHTML = `
            <span>${branch.name}</span>
            <span class="ph ph-check check-icon"></span>
        `;
        
        btn.addEventListener('click', () => {
            document.querySelectorAll('.contact-branch-btn').forEach(b => b.classList.remove('is-active'));
            btn.classList.add('is-active');
            updateContactInfo(branch);
        });

        branchList.appendChild(btn);
    });

    // Bilgileri Güncelleme Fonksiyonu
    function updateContactInfo(branch) {
        infoName.textContent = branch.name;

        // Adres Güncelle
        if (branch.address) {
            infoAddress.textContent = branch.address;
            document.getElementById('info-address-block').style.display = 'flex';
        } else {
            infoAddress.textContent = "Adres bilgisi mevcut değil. Lütfen iletişime geçin.";
            document.getElementById('info-address-block').style.display = 'flex';
        }

        // Telefon Güncelle
        if (branch.phone) {
            let formattedPhone = branch.phone.replace(/(\d{3})(\d{3})(\d{2})(\d{2})/, '$1 $2 $3 $4');
            if(formattedPhone.startsWith('905')) {
                formattedPhone = '0' + formattedPhone.substring(2);
            }
            infoPhone.textContent = formattedPhone;
            infoPhone.href = `tel:+${branch.phone}`;
            infoPhoneBlock.style.display = 'flex';
        } else {
            infoPhoneBlock.style.display = 'none';
        }

        // WhatsApp Güncelle
        if (branch.whatsapp) {
            infoWa.href = `https://wa.me/${branch.whatsapp}`;
            infoWaBlock.style.display = 'flex';
        } else {
            infoWaBlock.style.display = 'none';
        }

        // Instagram Güncelle
        if (branch.instagram) {
            infoInstagram.href = branch.instagram;
            infoInstagramBlock.style.display = 'flex';
        } else {
            infoInstagramBlock.style.display = 'none';
        }

        // Harita Güncelle (Artık direkt hazır embed linkini basıyoruz)
        infoActions.style.display = 'block';
        mapIframe.src = branch.mapEmbed;
        
        // Yol Tarifi Linki için adres veya koordinat kullan
        infoMapsLink.href = `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(branch.address || branch.mapEmbed)}`;
    }

    // Sayfa yüklendiğinde ilk şubeyi göster
    updateContactInfo(contactBranches[0]);
});

document.addEventListener("DOMContentLoaded", () => {
    // Eğer link #subelerimiz ile gelindiyse çalış
    if (window.location.hash === "#subelerimiz") {
        const target = document.getElementById("subelerimiz");
        if (target) {
            // ScrollTrigger animasyonlarının ve resimlerin yerleşmesi için bekle
            setTimeout(() => {
                const yOffset = -100; // Navbar yüksekliği kadar boşluk bırak
                const y = target.getBoundingClientRect().top + window.pageYOffset + yOffset;
                window.scrollTo({ top: y, behavior: "smooth" });
            }, 500);
        }
    }
});