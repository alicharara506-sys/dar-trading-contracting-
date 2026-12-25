// Company details and the About-us copy, taken from DAR's company profile.
// The Arabic is a draft and needs a native review.
export const locales = ["en","ar","fr"];
export const company = {
  "name": "DAR Trading & Contracting",
  "phone": "+961 79 004 108",
  "tel": "tel:+96179004108",
  "email": "darcontracting2026@gmail.com",
  // Digits only, no "+": the WhatsApp destination for every wa.me link (page footer, detail, closing screen, list).
  "whatsapp": "96179004108"
};
/** A wa.me link; `text` is the (already localized) message, URL-encoded. */
export const waLink = text => `https://wa.me/${company.whatsapp}` + (text ? `?text=${encodeURIComponent(text)}` : '');
export const content = {
  "en": {
    "story": [
      "Our story",
      "DAR means home.",
      "Home means security for your investment, your vision, and your trust.",
      "DAR was founded around a simple commitment. Clients pay for verified results. We communicate openly, raise difficult news early and take responsibility for the work at every stage.",
      "The payment schedule is agreed for each project."
    ],
    "purpose": [
      [
        "Mission",
        "Deliver With Integrity. Every Time.",
        "To deliver complete construction and finishing with the precision, transparency, and professionalism that our clients deserve."
      ],
      [
        "Vision",
        "The Most Trusted Name in Construction.",
        "To be among the most trusted long-term companies in the construction industry — the name every client recommends without hesitation."
      ]
    ],
    "values": [
      "Trust",
      "Loyalty",
      "Integrity",
      "Commitment",
      "Excellence"
    ],
    "why": [
      "Why DAR",
      "Your project, delivered exactly as agreed — on time, on budget, to the last detail.",
      [
        "Long-term partnerships",
        "Honest communication, including difficult news early",
        "Full accountability for the work",
        "Reliable delivery",
        "Reasonable, competitive pricing"
      ]
    ],
    "services": [
      "Services",
      "Full-Service Delivery.",
      "From Design to Handover."
    ],
    "trades": [
      [
        "Interior & Exterior Finishing",
        "Epoxy flooring, tiles, natural and artificial stone, marble, granite, interlocking pavers and textured concrete. Interior and exterior painting, gypsum board and PVC ceilings, and metallic ceiling systems."
      ],
      [
        "Plumbing",
        "Complete water supply and drainage systems, including PVC plumbing and testing before handover."
      ],
      [
        "Electrical",
        "Wiring and cabling, electrical panels and distribution boards, and lighting."
      ],
      [
        "Design & Project Management",
        "Architecture, planning and end-to-end oversight from the first drawing through handover."
      ]
    ]
  },
  "ar": {
    "story": [
      "قصتنا",
      "«دار» تعني المنزل.",
      "المنزل أي الأمان — الأمان لاستثمارك، لرؤيتك ولثقتك.",
      "تأسّست دار على التزام واضح: يدفع العميل مقابل العمل المُنجز والمتحقّق منه. نتواصل بشفافية ونُطلع عملاءنا على المستجدّات الصعبة مبكراً ونتحمّل مسؤولية العمل في كل مرحلة.",
      "يُتّفق على جدول الدفعات لكل مشروع على حدة."
    ],
    "purpose": [
      [
        "رسالتنا",
        "نُسلّم بنزاهة. في كل مرة.",
        "تقديم أعمال البناء والتشطيب الكاملة بالدقة والشفافية والاحترافية التي يستحقها عملاؤنا."
      ],
      [
        "رؤيتنا",
        "الاسم الأكثر ثقة في قطاع البناء.",
        "أن نكون من أكثر الشركات ثقةً على المدى البعيد في قطاع البناء — الاسم الذي يوصي به كل عميل دون تردد."
      ]
    ],
    "values": [
      "الثقة",
      "الولاء",
      "النزاهة",
      "الالتزام",
      "التميّز"
    ],
    "why": [
      "لماذا دار",
      "مشروعك، منجز تماماً كما اتفقنا — في الموعد المحدد، ضمن الميزانية، حتى آخر تفصيل.",
      [
        "شراكات طويلة الأمد",
        "تواصل صادق وإبلاغ مبكر بالمستجدّات الصعبة",
        "مساءلة كاملة عن العمل",
        "تسليم موثوق",
        "أسعار مدروسة وتنافسية"
      ]
    ],
    "services": [
      "الخدمات",
      "خدمات متكاملة.",
      "من التصميم إلى التسليم."
    ],
    "trades": [
      [
        "التشطيبات الداخلية والخارجية",
        "أرضيات إيبوكسي، بلاط، حجر طبيعي واصطناعي، رخام، غرانيت، بلاط إنترلوك وخرسانة مزخرفة. دهان داخلي وخارجي، أسقف جبس بورد وPVC، وأنظمة أسقف معدنية."
      ],
      [
        "السباكة",
        "أنظمة متكاملة لإمداد المياه والصرف، بما في ذلك تمديدات PVC والاختبار قبل التسليم."
      ],
      [
        "الكهرباء",
        "تمديدات وأسلاك وكابلات، لوحات كهربائية ولوحات توزيع، وإنارة."
      ],
      [
        "التصميم وإدارة المشاريع",
        "التصميم المعماري والتخطيط والإشراف الكامل، من الرسم الأول حتى التسليم."
      ]
    ]
  },
  "fr": {
    "story": [
      "Notre histoire",
      "DAR signifie foyer.",
      "La sécurité, c’est ce que nous protégeons : votre investissement, votre vision, votre confiance.",
      "DAR a été fondée sur un engagement clair. Les clients paient pour des travaux vérifiés. Nous communiquons ouvertement, annonçons les difficultés dès qu’elles surviennent et assumons la responsabilité à chaque étape.",
      "Le calendrier de paiement est convenu pour chaque projet."
    ],
    "purpose": [
      [
        "Mission",
        "Livrer avec intégrité. Chaque fois.",
        "Livrer des travaux de construction et de finition complets avec la précision, la transparence et le professionnalisme que nos clients méritent."
      ],
      [
        "Vision",
        "Le nom le plus fiable dans la construction.",
        "Faire partie des entreprises les plus fiables sur le long terme dans le secteur de la construction — le nom que chaque client recommande sans hésitation."
      ]
    ],
    "values": [
      "Confiance",
      "Loyauté",
      "Intégrité",
      "Engagement",
      "Excellence"
    ],
    "why": [
      "Pourquoi DAR",
      "Votre projet, livré exactement comme convenu — dans les délais, dans le budget, jusqu'au dernier détail.",
      [
        "Partenariats durables",
        "Communication honnête, y compris les mauvaises nouvelles annoncées tôt",
        "Pleine responsabilité des travaux",
        "Livraison fiable",
        "Tarification raisonnable et compétitive"
      ]
    ],
    "services": [
      "Services",
      "Une prestation complète.",
      "De la conception à la remise des clés."
    ],
    "trades": [
      [
        "Travaux de finition intérieure et extérieure",
        "Sols époxy, carrelage, pierre naturelle et artificielle, marbre, granit, pavés autobloquants et béton texturé. Peinture intérieure et extérieure, plafonds en plaques de plâtre, en PVC et métalliques."
      ],
      [
        "Plomberie",
        "Systèmes complets d’alimentation en eau et d’évacuation, incluant les conduites PVC et les essais avant la remise des clés."
      ],
      [
        "Électricité",
        "Câblage, tableaux et coffrets de distribution, et éclairage."
      ],
      [
        "Conception et gestion de projet",
        "Architecture, planification et supervision complète — du premier croquis jusqu'à la remise des clés."
      ]
    ]
  }
};
