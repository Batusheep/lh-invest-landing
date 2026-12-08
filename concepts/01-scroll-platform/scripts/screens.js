// Replace filenames with real screenshots. Keep a consistent 1000:740 frame.
(() => {
const screens = {
  overview: 'overview.svg', users: '../../shared/platform-screens/profile-kind.jpg', offers: '../../shared/platform-screens/investor-catalog.jpg',
  transactions: 'transactions.svg', documents: 'documents.svg',
  admin: 'admin.svg', integrations: 'integrations.svg',
};
const modules = [
  { key: 'users', title: 'Пользователи<br>и роли', short: 'Пользователи и роли', description: 'Регистрация, личные кабинеты, разграничение прав, профили инвесторов и эмитентов.', caption: 'Каждому пользователю — свой доступ' },
  { key: 'offers', title: 'Инвестиционные<br>предложения', short: 'Инвестиционные предложения', description: 'Каталог, карточки проектов, параметры размещения, модерация и статусы.', caption: 'От публикации проекта до выбора инвестора' },
  { key: 'transactions', title: 'Сделки<br>и расчёты', short: 'Сделки и расчёты', description: 'Сценарии инвестирования, финансовые операции, история платежей и отчётность.', caption: 'Операции и история — в одном месте' },
  { key: 'documents', title: 'Документы<br>и уведомления', short: 'Документы и уведомления', description: 'Электронный документооборот, пользовательские документы, события по почте и в мессенджерах.', caption: 'Документы под рукой. События — на виду.' },
  { key: 'admin', title: 'Администрирование', short: 'Администрирование', description: 'Управление пользователями, контентом, заявками, операциями и аналитическими выгрузками.', caption: 'Рабочее пространство оператора платформы' },
  { key: 'integrations', title: 'Интеграции', short: 'Интеграции', description: 'Платёжные сервисы, идентификация, KYC/AML, SMS и другие сервисы по техническому заданию.', caption: 'Нужные сервисы — в вашем контуре' },
];
window.DinamikaData = { screens, modules };
})();
