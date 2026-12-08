---
name: "Динамика — концепция 02"
description: "Светлый лендинг с единым синим основным акцентом и серыми вторичными действиями."
colors:
  paper: "#fafbfc"
  ink: "#17191e"
  muted: "#585e68"
  accent: "#0052ff"
  accent-hover: "#0046db"
  accent-active: "#003bbb"
  accent-soft: "#edf1ff"
  accent-ink: "#1746b5"
  on-accent: "#fff"
  secondary: "#eceef1"
  secondary-hover: "#e0e4ea"
  secondary-active: "#d4d9e1"
  on-secondary: "#252930"
  surface: "#fff"
  section-glow-rgb: "0 82 255"
  surface-muted: "#f3f5f8"
  surface-tinted: "#edf1f8"
  muted-on-tinted: "#4c586e"
  line: "#dfe1e5"
  line-tinted: "#ccd4e3"
typography:
  display:
    fontFamily: "Golos Wave, Golos, Arial, sans-serif"
    fontSize: "clamp(44px, 4.5vw, 66px)"
    fontWeight: 400
    lineHeight: 1.08
    letterSpacing: "-.035em"
  body:
    fontFamily: "Golos, Arial, sans-serif"
    fontSize: "17px"
    lineHeight: 1.65
  button:
    fontFamily: "Golos, Arial, sans-serif"
    fontSize: "14px"
    lineHeight: 1.3
rounded:
  button: "8px"
  header-button: "7px"
  card: "16px"
components:
  button-primary:
    backgroundColor: "{colors.accent}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.button}"
    padding: "14px 22px"
    typography: "{typography.button}"
  button-primary-hover:
    backgroundColor: "{colors.accent-hover}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.button}"
    padding: "14px 22px"
    typography: "{typography.button}"
  button-primary-active:
    backgroundColor: "{colors.accent-active}"
    textColor: "{colors.on-accent}"
    rounded: "{rounded.button}"
    padding: "14px 22px"
    typography: "{typography.button}"
  button-secondary:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.on-secondary}"
    rounded: "{rounded.button}"
    padding: "14px 22px"
    typography: "{typography.button}"
  button-secondary-on-tinted:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-secondary}"
    hoverBackgroundColor: "{colors.surface-muted}"
    activeBackgroundColor: "{colors.secondary}"
  button-secondary-hover:
    backgroundColor: "{colors.secondary-hover}"
    textColor: "{colors.on-secondary}"
    rounded: "{rounded.button}"
    padding: "14px 22px"
    typography: "{typography.button}"
  button-secondary-active:
    backgroundColor: "{colors.secondary-active}"
    textColor: "{colors.on-secondary}"
    rounded: "{rounded.button}"
    padding: "14px 22px"
    typography: "{typography.button}"
  header-button:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.on-secondary}"
    rounded: "{rounded.header-button}"
    padding: "8px 14px"
  header-button-scrolled:
    backgroundColor: "{colors.secondary-hover}"
    textColor: "{colors.on-secondary}"
    rounded: "{rounded.header-button}"
    padding: "8px 14px"
  header-button-hover:
    backgroundColor: "{colors.secondary-active}"
    textColor: "{colors.on-secondary}"
    rounded: "{rounded.header-button}"
    padding: "8px 14px"
  header-button-active:
    backgroundColor: "#c8cfd9"
    textColor: "{colors.on-secondary}"
    rounded: "{rounded.header-button}"
    padding: "8px 14px"
---
# Концепция 02 — первый экран

Режим: Persuade. Композиция первого экрана центрированная, по направлению WorkOS Atlas. На десктопе восемь крупных HTML/CSS-фрагментов поднимаются из-под нижнего края сцены и собираются в два ряда вокруг центрального знака. Первые шесть используют готовые иллюстрации второй секции; ещё два — вывод средств и смена профиля из исходного интерфейса. На мобильном остаются только три: профили, предложение и счёт с операциями. Дополнительного ряда маленьких квадратов нет.

## Colors

Актуальная цветовая система извлечена из styles/main.css и styles/illustrations.css. Нормативные значения — во frontmatter; прежние разделы ниже сохраняют историю реализации.

**The One Accent Rule.** Единственный основной акцент — accent. Он объединяет основную кнопку, фокус, выделение текста, точки команды, иконки внедрения и синие элементы интерфейсных иллюстраций. Hover и active основной кнопки используют соответствующие оттенки accent-hover и accent-active; текст — on-accent.

**The Gray Secondary Rule.** По умолчанию вторичная кнопка и кнопка хедера используют серую группу secondary с текстом on-secondary. Вторичная кнопка проходит состояния secondary → secondary-hover → secondary-active. Хедер в покое использует secondary, после прокрутки secondary-hover, при наведении secondary-active; нажатие имеет локальный серый цвет, указанный в компонентном токене. Для голубых поверхностей предусмотрен общий модификатор button-on-tinted (см. buttons.md).

Мягкие синие поверхности и бейджи используют accent-soft; текст бейджей кейсов — accent-ink. Нейтральные поверхности, линии и тексты используют соответствующие существующие токены. Семантический зелёный положительных операций остаётся локальным цветом состояния в интерфейсной иллюстрации; логотипы сохраняют предоставленные цвета. Это не дополнительные основные акценты.

## Справочник дизайн-системы

Читай только документы, относящиеся к текущей задаче. Цветовые токены и общий контекст остаются в этом файле. Внутри тематических документов более поздние явно утверждённые уточнения имеют приоритет над предыдущими описаниями того же элемента.

| Задача | Документ |
|---|---|
| Хедер, первый экран, границы секций | [layout.md](design/layout.md) |
| Фрагменты интерфейса и возможности | [interface-illustrations.md](design/interface-illustrations.md) |
| Секция внедрения и её анимация | [implementation.md](design/implementation.md) |
| Команда, проекты и мокапы | [components.md](design/components.md) |
| Анимация первого экрана, логотип, loader | [hero-animation.md](design/hero-animation.md) |
| Появление секций при прокрутке | [scroll-reveal.md](design/scroll-reveal.md) |
| Типографика и заголовки | [typography.md](design/typography.md) |
| Кнопки и состояния | [buttons.md](design/buttons.md) |
| Чекбоксы | [checkboxes.md](design/checkboxes.md) |
| Выбор готовых иконок и общие правила морфинга SVG | [morphicons.md](design/morphicons.md) |
| Тарифы и сравнение редакций | [pricing/AGENTS.md](pricing/AGENTS.md) |
