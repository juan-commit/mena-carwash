// Completar con datos verificados del negocio antes de compartir una demo.
const modernBusiness = {
  name: 'MENA Carwash',
  countryCode: '505',
  localPhoneLength: 8,
  address: 'Del Centro Visual Pereira, 100 m al oeste y 50 m al sur. Plaza España, Managua, Nicaragua.',
  phone: '+50581844126',
  facebook: 'https://www.facebook.com/MenaCarwash/',
  email: 'mailto:moisesmenaa@hotmail.com',
  messenger: 'https://m.me/MenaCarwash',
  whatsapp: '',
  instagram: '',
  tiktok: '',
  directions: 'https://www.bing.com/maps?cp=12.136676848838~-86.287594981316&lvl=16',
  mapEmbed: 'https://maps.google.com/maps?q=12.136676848838,-86.287594981316&z=16&output=embed',
};

document.querySelectorAll('[data-contact]').forEach(link => {
  const field = link.dataset.contact;
  const value = modernBusiness[field];
  if (!value) return;
  link.href = field === 'phone' ? 'tel:' + value : value;
  link.hidden = false;
});

const businessAddress = document.getElementById('business-address');
if (businessAddress && modernBusiness.address) {
  businessAddress.textContent = modernBusiness.address;
}

const businessMap = document.getElementById('business-map');
if (businessMap && modernBusiness.mapEmbed) {
  businessMap.src = modernBusiness.mapEmbed;
  businessMap.hidden = false;
}
