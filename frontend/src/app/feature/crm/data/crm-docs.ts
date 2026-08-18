export type CrmProvider = 'bitrix24' | 'amocrm' | 'hubspot';

export type FieldDoc = {
  name: string;
  required: boolean;
  meaning: string;
};

export type EndpointDoc = {
  title: string;
  plain: string;
  method: 'GET' | 'POST';
  path: string;
  fields: FieldDoc[];
  example: string;
};

export type CrmDoc = {
  id: CrmProvider;
  title: string;
  summary: string;
  docsUrl: string;
  docsLabel: string;
  auth: string;
  mapping: Array<{ ours: string; theirs: string; meaning: string }>;
  steps: string[];
  create: EndpointDoc;
  list: EndpointDoc;
};

const UNIVERSAL_CREATE_FIELDS: FieldDoc[] = [
  { name: 'name', required: true, meaning: 'Имя клиента, 2–255 символов. Только буквы, пробел и дефис, без цифр.' },
  { name: 'phone', required: true, meaning: 'Телефон РФ: +7 и ровно 10 цифр, например +79001234567. Больше или меньше цифр сервис не примет.' },
  { name: 'source', required: true, meaning: 'Откуда заявка: сайт, реклама, телефон, партнёр. Не длиннее 255 символов.' },
  { name: 'comment', required: false, meaning: 'Любая пометка: удобное время звонка, интерес клиента. Не длиннее 2000 символов.' },
  { name: 'status', required: false, meaning: 'Статус. Если не передать — заявка будет «Новая».' },
];

const UNIVERSAL_LIST_FIELDS: FieldDoc[] = [
  { name: 'page', required: false, meaning: 'Номер страницы. Если не указать — первая.' },
  { name: 'limit', required: false, meaning: 'Сколько заявок вернуть за раз. Обычно 20, максимум 100.' },
  { name: 'offset', required: false, meaning: 'С какой записи начать. Можно вместо page.' },
  { name: 'sort', required: false, meaning: 'Сортировка, например {"name":"asc"} — по имени от А до Я.' },
  { name: 'status', required: false, meaning: 'Показать только этот статус: NEW, IN_PROGRESS, SUCCESS, REJECTED.' },
  { name: 'name / phone / source / comment', required: false, meaning: 'Поиск по части текста в этом поле.' },
];

export const UNIVERSAL_API = {
  intro:
    'Это общий способ работы с заявками. Любая CRM может создавать заявки и забирать список, не подстраиваясь под Bitrix или amoCRM. Ниже — два действия: создать заявку и получить список.',
  create: {
    title: 'Создать заявку',
    plain:
      'Отправьте данные клиента. Мы сохраним заявку и вернём её с номером. Этот номер потом нужен, чтобы менять статус.',
    method: 'POST' as const,
    path: '/api/leads',
    fields: UNIVERSAL_CREATE_FIELDS,
    example: `{
  "name": "Иван Петров",
  "phone": "+79001234567",
  "comment": "Перезвонить вечером",
  "source": "сайт"
}`,
  },
  list: {
    title: 'Получить список заявок',
    plain:
      'Заберите заявки из сервиса. Можно листать страницами, сортировать и оставить только нужный статус.',
    method: 'GET' as const,
    path: '/api/leads?page=1&limit=20&sort={"createdAt":"desc"}',
    fields: UNIVERSAL_LIST_FIELDS,
    example: '',
  },
};

export const CRM_DOCS: CrmDoc[] = [
  {
    id: 'bitrix24',
    title: 'Bitrix24',
    summary:
      'Bitrix24 — популярная CRM для отдела продаж. Лид в Bitrix — это та же наша заявка: человек оставил имя и телефон. Мы принимаем данные в том виде, в каком их отдаёт Bitrix, и сохраняем у себя.',
    docsUrl: 'https://apidocs.bitrix24.com/api-reference/crm/leads/crm-lead-add.html',
    docsLabel: 'Официальная страница Bitrix24 про создание лида',
    auth: 'В Bitrix24 зайдите в раздел разработчика и создайте входящий вебхук с правом работать с CRM. Это специальная ссылка портала. Её не нужно вставлять в наш сервис: Bitrix сам отправит заявку на наш адрес, когда появится новый лид.',
    mapping: [
      { ours: 'Имя', theirs: 'NAME и TITLE', meaning: 'Как клиента зовут. Если имени нет, берём заголовок лида.' },
      { ours: 'Телефон', theirs: 'PHONE → VALUE', meaning: 'Номер телефона. В Bitrix телефон лежит списком, берём первый.' },
      { ours: 'Комментарий', theirs: 'COMMENTS', meaning: 'Заметка менеджера или текст с формы.' },
      { ours: 'Источник', theirs: 'SOURCE_ID / SOURCE_DESCRIPTION', meaning: 'Откуда лид: сайт, звонок, реклама.' },
      { ours: 'Новая', theirs: 'STATUS_ID = NEW', meaning: 'Лид ещё не разобрали.' },
      { ours: 'В работе', theirs: 'STATUS_ID = IN_PROCESS', meaning: 'Менеджер уже взял лид.' },
      { ours: 'Успешно', theirs: 'STATUS_ID = CONVERTED', meaning: 'Лид стал клиентом.' },
      { ours: 'Отказ', theirs: 'STATUS_ID = JUNK', meaning: 'Лид некачественный или отказ.' },
    ],
    steps: [
      'Откройте ваш портал Bitrix24 и создайте входящий вебхук с доступом к CRM. Это даст Bitrix право отправлять данные наружу.',
      'В роботе или бизнес-процессе «когда создан лид» укажите наш адрес создания заявки. Bitrix отправит туда карточку лида.',
      'Проверьте на этой странице кнопкой «Проверить создание»: если ответ success — данные дошли и заявка появилась в таблице.',
      'Чтобы забирать заявки из нашего сервиса обратно в Bitrix, периодически запрашивайте список и создавайте лиды у себя методом crm.lead.add.',
    ],
    create: {
      title: 'Отправить лид из Bitrix24 к нам',
      plain:
        'Когда в Bitrix появляется лид, портал присылает нам его поля. Обязательны имя (или заголовок) и телефон. Остальное можно не слать.',
      method: 'POST',
      path: '/api/integrations/crm/bitrix24/leads',
      fields: [
        { name: 'fields.TITLE', required: false, meaning: 'Заголовок лида, например «Заявка с сайта».' },
        { name: 'fields.NAME', required: true, meaning: 'Имя клиента. Можно вместе с LAST_NAME. Только буквы, без цифр.' },
        { name: 'fields.LAST_NAME', required: false, meaning: 'Фамилия. Склеится с именем.' },
        { name: 'fields.PHONE[0].VALUE', required: true, meaning: 'Телефон. +7 и ровно 10 цифр. Дефисы из Bitrix снимем сами.' },
        { name: 'fields.COMMENTS', required: false, meaning: 'Комментарий к заявке.' },
        { name: 'fields.SOURCE_ID', required: false, meaning: 'Код источника Bitrix: WEB, CALL, EMAIL и т.д.' },
        { name: 'fields.STATUS_ID', required: false, meaning: 'Стадия лида. Если нет — будет «Новая».' },
      ],
      example: `{
  "fields": {
    "TITLE": "Заявка с сайта",
    "NAME": "Иван",
    "LAST_NAME": "Петров",
    "STATUS_ID": "NEW",
    "SOURCE_ID": "WEB",
    "COMMENTS": "Перезвонить вечером",
    "PHONE": [{ "VALUE": "+79001234567", "VALUE_TYPE": "WORK" }]
  }
}`,
    },
    list: {
      title: 'Забрать заявки в формате Bitrix24',
      plain:
        'Отдайте этот адрес интегратору, если Bitrix должен подтягивать заявки из нашего сервиса. Ответ похож на crm.lead.list: result и total.',
      method: 'GET',
      path: '/api/integrations/crm/bitrix24/leads?page=1&limit=20',
      fields: UNIVERSAL_LIST_FIELDS,
      example: '',
    },
  },
  {
    id: 'amocrm',
    title: 'amoCRM',
    summary:
      'amoCRM (Kommo) работает со сделками. Сделка — это наша заявка плюс контакт. Телефон в amoCRM обычно лежит в доп. поле PHONE, а не в самой сделке.',
    docsUrl: 'https://www.amocrm.ru/developers/content/crm_platform/leads-api',
    docsLabel: 'Официальная страница amoCRM про сделки',
    auth: 'В amoCRM создайте интеграцию и получите ключ доступа (токен). Его использует amoCRM, когда отправляет нам новую сделку. В этот тестовый сервис ключ вставлять не нужно.',
    mapping: [
      { ours: 'Имя', theirs: 'name или контакт в _embedded', meaning: 'Название сделки или имя контакта.' },
      { ours: 'Телефон', theirs: 'поле PHONE', meaning: 'Телефон из дополнительных полей сделки или контакта.' },
      { ours: 'Комментарий', theirs: 'поле COMMENT', meaning: 'Текст заметки.' },
      { ours: 'Источник', theirs: 'поле SOURCE', meaning: 'Откуда пришла сделка.' },
      { ours: 'Статус', theirs: 'status_id', meaning: 'new, in_progress, success, lost.' },
    ],
    steps: [
      'Создайте интеграцию в amoCRM и сохраните токен — он понадобится, когда будете настраивать отправку из amoCRM.',
      'В Digital Pipeline (воронке) добавьте действие: при появлении сделки отправить данные на наш адрес создания.',
      'Телефон положите в дополнительное поле с кодом PHONE. Без телефона заявку не примем.',
      'Проверьте кнопкой на этой странице. Если нужно забирать заявки обратно в amoCRM, запросите список — мы отдадим его в обёртке _embedded.leads.',
    ],
    create: {
      title: 'Отправить сделку из amoCRM к нам',
      plain:
        'Пришлите сделку так, как это делает amoCRM: имя, телефон в доп. полях, по желанию контакт. Имя можно взять из сделки или из контакта.',
      method: 'POST',
      path: '/api/integrations/crm/amocrm/leads',
      fields: [
        { name: 'name', required: true, meaning: 'Название сделки. Если есть контакт — предпочтём имя контакта. Только буквы.' },
        { name: 'status_id', required: false, meaning: 'Стадия: new, in_progress, success, lost.' },
        { name: 'custom_fields_values PHONE', required: true, meaning: 'Телефон. +7 и ровно 10 цифр, без лишних символов в API.' },
        { name: 'custom_fields_values COMMENT', required: false, meaning: 'Комментарий менеджера.' },
        { name: 'custom_fields_values SOURCE', required: false, meaning: 'Источник, например «сайт».' },
        { name: '_embedded.contacts[0].name', required: false, meaning: 'Имя человека в сделке.' },
      ],
      example: `{
  "name": "Заявка с сайта",
  "status_id": "new",
  "custom_fields_values": [
    { "field_code": "PHONE", "values": [{ "value": "+79001234567" }] },
    { "field_code": "COMMENT", "values": [{ "value": "Перезвонить вечером" }] },
    { "field_code": "SOURCE", "values": [{ "value": "сайт" }] }
  ],
  "_embedded": {
    "contacts": [{ "name": "Иван Петров" }]
  }
}`,
    },
    list: {
      title: 'Забрать заявки в формате amoCRM',
      plain: 'Список приходит так же, как GET /api/v4/leads: сделки лежат в _embedded.leads.',
      method: 'GET',
      path: '/api/integrations/crm/amocrm/leads?page=1&limit=20',
      fields: UNIVERSAL_LIST_FIELDS,
      example: '',
    },
  },
  {
    id: 'hubspot',
    title: 'HubSpot',
    summary:
      'HubSpot — международная CRM. Заявка у них обычно контакт: имя, телефон, статус лида. Мы принимаем тот же формат, что и их API контактов.',
    docsUrl: 'https://developers.hubspot.com/docs/api-reference/legacy/crm/objects/contacts/guide',
    docsLabel: 'Официальная страница HubSpot про контакты',
    auth: 'В HubSpot создайте Private App и выдайте права читать и создавать контакты. Токен остаётся в HubSpot: его использует их сценарий, когда отправляет нам нового контакта.',
    mapping: [
      { ours: 'Имя', theirs: 'firstname + lastname', meaning: 'Имя и фамилия контакта.' },
      { ours: 'Телефон', theirs: 'phone', meaning: 'Телефон контакта.' },
      { ours: 'Комментарий', theirs: 'message', meaning: 'Сообщение с формы или заметка.' },
      { ours: 'Источник', theirs: 'hs_analytics_source', meaning: 'Откуда контакт узнал о вас.' },
      { ours: 'Новая', theirs: 'hs_lead_status = NEW', meaning: 'Новый лид.' },
      { ours: 'В работе', theirs: 'IN_PROGRESS', meaning: 'Идёт работа.' },
      { ours: 'Успешно', theirs: 'CLOSED_WON', meaning: 'Сделка состоялась.' },
      { ours: 'Отказ', theirs: 'UNQUALIFIED', meaning: 'Не подходит или отказ.' },
    ],
    steps: [
      'Создайте Private App в настройках HubSpot и скопируйте токен — он нужен сценарию на стороне HubSpot.',
      'В workflow «создан контакт» добавьте отправку на наш адрес создания заявки.',
      'В запросе должны быть имя (firstname) и телефон. Без них заявку не примем.',
      'Проверьте кнопкой на странице. Чтобы выгрузить заявки в HubSpot, запросите список и создайте контакты у себя через /crm/v3/objects/contacts.',
    ],
    create: {
      title: 'Отправить контакт из HubSpot к нам',
      plain: 'Пришлите объект properties — так устроен API HubSpot. Нужны имя и телефон.',
      method: 'POST',
      path: '/api/integrations/crm/hubspot/leads',
      fields: [
        { name: 'properties.firstname', required: true, meaning: 'Имя. Вместе с lastname станет ФИО заявки. Только буквы.' },
        { name: 'properties.lastname', required: false, meaning: 'Фамилия.' },
        { name: 'properties.phone', required: true, meaning: 'Телефон. +7 и ровно 10 цифр. Можно mobilephone.' },
        { name: 'properties.message', required: false, meaning: 'Комментарий или текст обращения.' },
        { name: 'properties.hs_lead_status', required: false, meaning: 'Статус лида HubSpot.' },
        { name: 'properties.hs_analytics_source', required: false, meaning: 'Источник контакта.' },
      ],
      example: `{
  "properties": {
    "firstname": "Иван",
    "lastname": "Петров",
    "phone": "+79001234567",
    "message": "Перезвонить вечером",
    "hs_lead_status": "NEW",
    "hs_analytics_source": "OFFLINE"
  }
}`,
    },
    list: {
      title: 'Забрать заявки в формате HubSpot',
      plain: 'Список выглядит как у HubSpot: массив results, у каждой записи properties.',
      method: 'GET',
      path: '/api/integrations/crm/hubspot/leads?page=1&limit=20',
      fields: UNIVERSAL_LIST_FIELDS,
      example: '',
    },
  },
];
