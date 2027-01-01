// === НАСТРОЙКИ ИНТЕГРАЦИЙ ===
// 1. Настройки Telegram (создайте бота через @BotFather и узнайте свой ID через @userinfobot)
const TELEGRAM_BOT_TOKEN = 'ВСТАВЬТЕ_СЮДА_ТОКЕН_БОТА';
const TELEGRAM_CHAT_ID = 'ВСТАВЬТЕ_СЮДА_ВАШ_CHAT_ID';

// 2. Настройки Formspree (зарегистрируйтесь на formspree.io с почтой clearwork@... и вставьте ссылку формы)
const FORMSPREE_ENDPOINT = 'https://formspree.io';

// Автовыбор услуги при клике на кнопку в карточке
document.querySelectorAll('.select-service').forEach(button => {
    button.addEventListener('click', () => {
        const serviceName = button.getAttribute('data-service');
        const selectEl = document.getElementById('service');
        selectEl.value = serviceName;
        document.getElementById('order-form').scrollIntoView({ behavior: 'smooth' });
    });
});

// Обработка отправки формы
document.getElementById('leadForm').addEventListener('submit', async function(e) {
    e.preventDefault();

    const submitBtn = document.getElementById('submitBtn');
    const statusEl = document.getElementById('formStatus');

    const name = document.getElementById('name').value.trim();
    const phone = document.getElementById('phone').value.trim();
    const service = document.getElementById('service').value;
    const comment = document.getElementById('comment').value.trim();

    submitBtn.disabled = true;
    submitBtn.textContent = 'Отправка...';
    statusEl.textContent = '';

    const messageText = `🧹 Новая заявка с сайта «Чистый Дом» (Клининг):\n\n` +
                        `👤 Имя: ${name}\n` +
                        `📞 Телефон: ${phone}\n` +
                        `🛠 Услуга: ${service}\n` +
                        `💬 Комментарий: ${comment || 'Не указан'}`;

    // Запрос 1: Отправка в Telegram
    const sendTelegram = async () => {
        if (TELEGRAM_BOT_TOKEN.includes('ВСТАВЬТЕ')) return false;
        const url = `https://telegram.org{TELEGRAM_BOT_TOKEN}/sendMessage`;
        const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                chat_id: TELEGRAM_CHAT_ID,
                text: messageText
            })
        });
        return res.ok;
    };

    // Запрос 2: Отправка на почту через Formspree
    const sendFormspree = async () => {
        if (FORMSPREE_ENDPOINT.includes('ВСТАВЬТЕ')) return false;
        const res = await fetch(FORMSPREE_ENDPOINT, {
            method: 'POST',
            headers: {
                'Accept': 'application/json',
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                site: 'Чистый Дом (Клининг)',
                name: name,
                phone: phone,
                service: service,
                comment: comment
            })
        });
        return res.ok;
    };

    try {
        // Запускаем оба инструмента параллельно
        const results = await Promise.allSettled([sendTelegram(), sendFormspree()]);
        const isAnySuccess = results.some(r => r.status === 'fulfilled' && r.value === true);

        if (isAnySuccess) {
            statusEl.style.color = '#10b981';
            statusEl.textContent = '✅ Спасибо! Заявка принята. Мы свяжемся с вами в ближайшее время.';
            this.reset();
            document.getElementById('phone').value = '+37529';
        } else {
            // Если ключи еще не вставлены, выводим тестовое сообщение для проверки верстки
            statusEl.style.color = '#0284c7';
            statusEl.textContent = 'ℹ️ Форма работает! Осталось прописать токен Telegram и ссылку Formspree в script.js.';
        }
    } catch (error) {
        statusEl.style.color = '#ef4444';
        statusEl.textContent = '❌ Ошибка сети. Пожалуйста, позвоните нам или напишите в Telegram.';
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Узнать стоимость';
    }
});
