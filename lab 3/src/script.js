'use strict';

const FLASH_TIME = 1000; // длительность цветовой подсветки полей формы

const COLOR_RESET = '#ff5c5c';   // форма очищена
const COLOR_CANCEL = '#5cd65c';  // очистка отменена
const COLOR_SUBMIT = '#5c9dff';  // данные отправлены

document.addEventListener('DOMContentLoaded', function () {
    initMenuHighlight();
    initColumnShadow();
    initAsidePopups();
    initFormHandlers();
});


/* 1. Подсветка раздела при выборе пункта меню */

function initMenuHighlight() {
    const nav = document.getElementById('catNav');
    const links = nav.querySelectorAll('a.nav-link');

    let activeSection = null;

    links.forEach(function (link) {
        link.addEventListener('click', function () {
            const sectionId = link.getAttribute('href').substring(1);
            const section = document.getElementById(sectionId);
            if (!section) {
                return;
            }

            // возвращаем начальный фон ранее выбранному разделу
            if (activeSection && activeSection !== section) {
                activeSection.classList.remove('section-selected');
            }

            // меняем фон выбранного раздела
            section.classList.add('section-selected');
            activeSection = section;
        });
    });
}


/* 2. Выделение столбца таблицы тенью */

function initColumnShadow() {
    const table = document.getElementById('breedTable');
    // названия столбцов - ячейки второй строки заголовка
    const headers = document.querySelectorAll('#breedHead th');
    // строки тела таблицы
    const rows = table.tBodies[0].rows;

    // номер выделенного столбца, -1 - выделения нет
    let activeIndex = -1;

    // включение / выключение тени у всех ячеек столбца с index
    function setColumnShadow(index, enabled) {
        for (let i = 0; i < rows.length; i++) {
            rows[i].cells[index].classList.toggle('column-shadow', enabled);
        }
        headers[index].classList.toggle('column-head-active', enabled);
    }

    headers.forEach(function (th, index) {
        th.addEventListener('click', function () {
            // снимаем текущее выделение, если оно есть
            if (activeIndex !== -1) {
                setColumnShadow(activeIndex, false);
            }
            // повторное нажатие на тот же столбец - снятие выделения
            if (activeIndex === index) {
                activeIndex = -1;
                return;
            }
            // выделяем новый столбец
            setColumnShadow(index, true);
            activeIndex = index;
        });
    });
}


/* 3. Вывод содержимого <aside> во всплывающем окне */

function initAsidePopups() {
    const asides = document.getElementsByTagName('aside');

    for (let i = 0; i < asides.length; i++) {
        const aside = asides[i];

        aside.addEventListener('click', function () {
            const title = aside.querySelector('.aside-title');
            const text = aside.querySelector('.aside-text');

            const titleText = title ? normalize(title.textContent) : '';
            const bodyText = text ? normalize(text.textContent) : normalize(aside.textContent);

            window.alert(titleText + '\n\n' + bodyText);
        });
    }
}

// пробелы
function normalize(str) { return str.replace(/\s+/g, ' ').trim(); }


/* 4. Обработка кнопок сброса и отправки формы */

function initFormHandlers() {
    const form = document.forms['catForm'];
    if (!form) { return; }

    const fields = Array.prototype.filter.call(form.elements, function (el) {
        return el.type !== 'submit' && el.type !== 'reset' && el.type !== 'button';
    });

    let flashTimer = null;

    // установка цвета фона одного поля
    function paintField(field, color) {
        field.style.backgroundColor = color;
        // у флажка и ползунка фон почти не виден, поэтому дублируем цвет рамкой
        if (field.type === 'checkbox' || field.type === 'range') {
            field.style.outline = color ? '3px solid ' + color : '';
        }
    }

    // подсветка всех полей цветом color на FLASH_TIME
    function flashFields(color, afterFlash) {
        clearTimeout(flashTimer);
        fields.forEach(function (field) {
            paintField(field, color);
        });

        flashTimer = setTimeout(function () {
            fields.forEach(function (field) {
                paintField(field, '');
            });
            if (afterFlash) {
                requestAnimationFrame(function () {
                    setTimeout(afterFlash, 0);
                });
            }
        }, FLASH_TIME);
    }

    // кнопка сброса. событие reset возникает до очистки полей и может быть отменено
    form.addEventListener('reset', function (event) {
        const confirmed = window.confirm('Вы действительно хотите очистить анкету?');
        if (confirmed) {
            flashFields(COLOR_RESET);
        } else {
            event.preventDefault();
            flashFields(COLOR_CANCEL);
        }
    });

    // кнопка отправки
    form.addEventListener('submit', function (event) {
        event.preventDefault();
        flashFields(COLOR_SUBMIT, function () {
            window.alert('Данные анкеты отправлены!');
        });
    });
}
