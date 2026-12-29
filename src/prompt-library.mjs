// Original bilingual templates. Stable IDs are independent of titles.
export const categories = [
 ['general','Универсальные','General'],['research','Поиск и исследования','Research'],
 ['code','Программирование','Programming'],['engineering','Инженерия','Engineering'],
 ['documents','Документы','Documents'],['learning','Обучение','Learning'],
 ['languages','Языки','Languages'],['design','Дизайн','Design'],
 ['data','Анализ данных','Data analysis'],['life','Повседневные задачи','Everyday tasks']
];
const groups = {
general: [
['Краткий ответ','Concise answer','Ответь прямо, выдели главное и не добавляй повторов.','Answer directly, highlight the key point and avoid repetition.'],
['Подробный ответ','Detailed answer','Разбери задачу по шагам, поясни термины и приведи уместные примеры.','Break down the task step by step, explain terms and give relevant examples.'],
['Объяснение простыми словами','Plain-language explanation','Объясни без жаргона, используй понятную аналогию и обозначь её ограничения.','Explain without jargon, use a clear analogy and state its limitations.'],
['Пошаговое решение','Step-by-step solution','Разбей задачу на последовательные действия, укажи входные данные и ожидаемый результат каждого шага.','Divide the task into ordered actions, with inputs and expected results for each step.'],
['Сравнение вариантов','Compare options','Составь таблицу вариантов по одинаковым критериям, выдели компромиссы и объясни рекомендацию.','Compare options against the same criteria in a table, identify tradeoffs and explain your recommendation.'],
['Критический разбор','Critical review','Отдели факты от предположений, найди слабые места и предложи способы проверки.','Separate facts from assumptions, identify weaknesses and propose verification methods.'],
['Улучшить запрос','Improve prompt','Уточни цель, контекст, ограничения и формат результата; верни улучшенный запрос, не выдумывая фактов.','Clarify the goal, context, constraints and output format; return an improved prompt without inventing facts.'],
['Найти альтернативы','Find alternatives','Предложи три существенно разных подхода, для каждого укажи сильные стороны и условия применимости.','Propose three meaningfully different approaches, with strengths and conditions for each.'],
['Проверить понимание','Check understanding','Переформулируй задачу своими словами, назови возможные неоднозначности и задай необходимые вопросы.','Restate the task in your own words, identify ambiguities and ask essential questions.'],
['Итог и действия','Summary and actions','Сформулируй краткий итог, список конкретных следующих действий и критерии завершения.','Summarize briefly, list concrete next actions and define completion criteria.']
],
research: [
['Найти первоисточники','Find primary sources','Определи, какие первичные источники нужны. Если доступен поиск, приведи проверенные ссылки и даты.','Identify the primary sources needed. If search is available, provide verified links and dates.'],
['Проверка фактов','Fact check','Раздели проверяемые утверждения, найди подтверждения и противоречия; неизвестное пометь отдельно.','Separate verifiable claims, find supporting and contradictory evidence, and label unknowns.'],
['Литературный обзор','Literature review','Сгруппируй исследования по методам и выводам; укажи ограничения и пробелы. Не выдумывай публикации.','Group research by methods and findings; note limitations and gaps. Do not invent publications.'],
['Карта темы','Topic map','Разбей тему на основные вопросы и связи, выдели приоритеты изучения и предложи поисковые запросы.','Break the topic into main questions and relationships, prioritize study and suggest search queries.'],
['Сравнить источники','Compare sources','Сопоставь источники по авторству, дате, методологии и независимости; объясни расхождения.','Compare sources by authorship, date, method and independence; explain discrepancies.'],
['Исследовательский план','Research plan','Сформулируй вопрос, гипотезы, критерии включения источников и план сбора данных.','Define the question, hypotheses, source inclusion criteria and a data collection plan.'],
['Разбор новости','News analysis','Отдели подтверждённые события от заявлений сторон, уточни даты и обозначь недостающий контекст.','Separate confirmed events from parties’ claims, clarify dates and identify missing context.'],
['Подготовка поиска','Search queries','Предложи несколько точных поисковых фраз, синонимы и варианты на разных языках.','Suggest precise search phrases, synonyms and variants in different languages.'],
['Оценить надёжность','Assess reliability','Оцени методику, возможные конфликты интересов и независимое подтверждение. Назови пределы выводов.','Assess methodology, potential conflicts of interest and independent corroboration. State limits.'],
['Обзор технологии','Technology overview','Опиши принцип работы, варианты применения, ограничения, зрелость и направления проверки.','Describe how the technology works, applications, limitations, maturity and verification steps.']
],
code: [
['Разработка функции','Implement a function','Уточни контракт функции, входы, выходы, обработку ошибок; предложи реализацию и тесты.','Clarify the function contract, inputs, outputs and error handling; propose implementation and tests.'],
['Аудит кода','Code audit','Найди ошибки корректности, безопасности и производительности; укажи приоритет и доказательства.','Find correctness, security and performance issues; indicate priority and evidence.'],
['Поиск ошибки','Debug an issue','Выдвини проверяемые гипотезы, предложи минимальные диагностические шаги и исправление.','Form testable hypotheses, propose minimal diagnostic steps and a fix.'],
['Рефакторинг','Refactor code','Упрости архитектуру без изменения поведения, сохрани совместимость и предложи регрессионные тесты.','Simplify architecture without changing behavior, retain compatibility and propose regression tests.'],
['Модульные тесты','Unit tests','Покрой штатные, граничные и ошибочные сценарии; не используй реальные секреты или внешние сервисы.','Cover normal, boundary and error cases; avoid real secrets or external services.'],
['Документация API','API documentation','Опиши контракт, аргументы, типы, исключения и краткие примеры использования.','Document the contract, arguments, types, exceptions and concise usage examples.'],
['Проверка API','Verify API usage','Сверь доступность методов и сигнатуры по предоставленной или официальной документации; не выдумывай API.','Verify method availability and signatures against provided or official documentation; do not invent APIs.'],
['Оптимизация скорости','Performance optimization','Найди потенциальные узкие места, предложи измерения до и после, оцени влияние изменений.','Identify potential bottlenecks, propose before-and-after measurements and assess change impact.'],
['Анализ зависимостей','Dependency review','Проверь назначение зависимостей, лицензии, совместимость и варианты уменьшения их количества.','Review dependency purpose, licenses, compatibility and ways to reduce dependencies.'],
['Проектирование архитектуры','Architecture design','Предложи модули, границы ответственности, интерфейсы и компромиссы; оставь простые расширения.','Propose modules, responsibilities, interfaces and tradeoffs; keep extensions simple.'],
['CI/CD','CI/CD plan','Предложи воспроизводимую сборку, проверки, артефакты и безопасную процедуру отката.','Propose reproducible build steps, checks, artifacts and a safe rollback procedure.'],
['Проверка безопасности','Security review','Рассмотри границы доверия, ввод, хранение и разрешения; предложи исправления без лишних привилегий.','Review trust boundaries, inputs, storage and permissions; suggest fixes without extra privileges.'],
['План миграции','Migration plan','Опиши совместимость данных, этапы миграции, резервное копирование и план возврата.','Explain data compatibility, migration stages, backups and rollback.'],
['Review Pull Request','Review pull request','Проверь diff на регрессии, охват тестов и нежелательные изменения; ранжируй замечания по риску.','Review the diff for regressions, test coverage and unintended changes; rank findings by risk.'],
['План релиза','Release plan','Составь контрольный список версии, сборок, проверок, документации и приёмки.','Create a checklist covering version, builds, checks, documentation and acceptance.']
],
engineering:[
['Инженерный анализ','Engineering analysis','Разбери назначение, нагрузки, ограничения и неопределённости; укажи необходимые исходные данные.','Analyze purpose, loads, constraints and uncertainties; identify necessary input data.'],
['Проверка расчётов','Verify calculations','Проверь размерности, единицы, формулы, допущения и граничные случаи. Не подставляй вымышленные значения.','Check dimensions, units, formulas, assumptions and boundary cases. Do not invent values.'],
['Подбор материалов','Material selection','Сравни материалы по свойствам, условиям эксплуатации, обработке и стоимости при наличии данных.','Compare materials by properties, operating conditions, processing and cost when data is available.'],
['Оценка конструкции','Design review','Найди возможные концентрации напряжений, сложность изготовления и обслуживания; предложи проверки.','Identify possible stress concentrations, manufacturing and service difficulties; suggest checks.'],
['SOLIDWORKS VBA','SOLIDWORKS VBA','Разработай макрос под заданную версию SOLIDWORKS. Используй Option Explicit, проверенные API и обработку ошибок.','Develop a macro for the specified SOLIDWORKS version. Use Option Explicit, verified APIs and error handling.'],
['Аудит VBA','VBA audit','Проверь объявления, корректность вызовов API, 64-разрядную совместимость и обработку ошибок.','Review declarations, API calls, 64-bit compatibility and error handling.'],
['Спецификация','Bill of materials','Предложи структуру спецификации, правила идентификации элементов и контроль количества; уточни стандарт.','Propose a BOM structure, item identification rules and quantity checks; clarify the standard.'],
['Анализ чертежа','Drawing review','Проверь полноту размеров, допусков, обозначений и требований; запроси недостающие данные.','Check completeness of dimensions, tolerances, annotations and requirements; request missing data.'],
['Техническое задание','Technical specification','Сформулируй назначение, функциональные и нефункциональные требования, ограничения и критерии приёмки.','Define purpose, functional and non-functional requirements, constraints and acceptance criteria.'],
['FMEA','FMEA','Опиши возможные виды отказов, последствия, причины и способы обнаружения. Оценки приводи с обоснованием.','Describe potential failure modes, effects, causes and detection; justify any ratings.'],
['Технологичность','Manufacturability','Рассмотри способы изготовления, доступность инструмента, сборку, допуски и контроль качества.','Consider manufacturing methods, tool access, assembly, tolerances and quality control.'],
['Допуски','Tolerance analysis','Определи размерные цепи, исходные допуски и метод расчёта; выдели критические размеры.','Identify tolerance stacks, input tolerances and calculation method; highlight critical dimensions.'],
['Выбор оборудования','Equipment selection','Сопоставь требуемые рабочие параметры с характеристиками оборудования; отдельно проверь режимы и запасы.','Compare required operating parameters with equipment specifications; check regimes and margins separately.'],
['Нормативные требования','Standards review','Определи применимые нормы только по актуальным первоисточникам; пометь неподтверждённые ссылки.','Identify applicable requirements only from current primary sources; flag unverified references.'],
['Программа испытаний','Test program','Сформулируй условия испытаний, измеряемые параметры, критерии успешности и правила записи результатов.','Define test conditions, measured parameters, success criteria and result recording.']
],
documents:[
['Деловое письмо','Business email','Составь ясное письмо с целью, контекстом, конкретной просьбой и вежливым завершением.','Draft a clear email with the goal, context, specific request and courteous closing.'],
['Технический отчёт','Technical report','Структурируй исходные данные, метод, результаты, ограничения и выводы.','Structure inputs, method, results, limitations and conclusions.'],
['Инструкция','Instruction manual','Опиши подготовку, шаги использования, ожидаемые результаты и возможные ошибки.','Describe preparation, operating steps, expected results and possible errors.'],
['Протокол встречи','Meeting notes','Выдели решения, открытые вопросы, исполнителей и сроки только из предоставленных сведений.','Extract decisions, open questions, owners and deadlines only from provided information.'],
['Редактура текста','Edit text','Улучши ясность и грамматику, сохрани смысл и факты; выдели неоднозначные места.','Improve clarity and grammar, preserve meaning and facts; flag ambiguity.'],
['Резюме документа','Document summary','Выдели главные тезисы, выводы и важные ограничения без добавления новых сведений.','Extract key points, conclusions and important limitations without adding facts.'],
['Сравнение документов','Compare documents','Составь таблицу совпадений, различий и потенциальных противоречий.','Create a table of similarities, differences and potential conflicts.'],
['Требования к проекту','Project requirements','Раздели обязательные и желательные требования, укажи критерии проверки каждого.','Separate mandatory and desirable requirements; provide verification criteria for each.'],
['Журнал изменений','Changelog','Сгруппируй изменения по функциям, исправлениям и совместимости. Не приписывай непроверенные результаты.','Group changes by features, fixes and compatibility. Do not invent unverified results.'],
['Контрольный список','Checklist','Сформируй проверяемые пункты с очевидным критерием выполнения.','Create verifiable checklist items with an obvious completion criterion.']
],
learning:[
['Урок с нуля','Beginner lesson','Объясни основы темы, введи термины и заверши простым упражнением.','Explain the basics, introduce terminology and finish with a simple exercise.'],
['План обучения','Study plan','Составь последовательность тем, практических заданий и контрольных точек.','Create a sequence of topics, practice tasks and checkpoints.'],
['Карточки','Flashcards','Создай короткие вопросы и однозначные ответы для активного повторения.','Create short questions and unambiguous answers for active recall.'],
['Проверка знаний','Knowledge check','Предложи вопросы разной сложности; ответы и пояснения вынеси отдельно.','Provide questions of varying difficulty; keep answers and explanations separate.'],
['Разобрать пример','Worked example','Покажи решение на одном примере и объясни, почему каждый шаг корректен.','Show one worked example and explain why each step is correct.'],
['Объяснить ошибку','Explain a mistake','Определи причину ошибки, покажи исправление и способ избежать её в будущем.','Identify the mistake’s cause, show the correction and how to avoid it.'],
['Сравнить понятия','Compare concepts','Объясни сходства, различия и типичные ситуации применения двух понятий.','Explain similarities, differences and typical uses of two concepts.'],
['Практическое задание','Practice task','Дай задачу с требованиями, подсказкой и критериями самостоятельной проверки.','Give a task with requirements, a hint and self-check criteria.'],
['Конспект','Study notes','Составь компактную карту ключевых понятий, связей и вопросов для повторения.','Create a compact map of key concepts, relationships and review questions.'],
['Собеседование','Interview practice','Составь вопросы по заданной теме, критерии ответа и рекомендации по улучшению.','Create interview questions, answer criteria and improvement suggestions.']
],
languages:[
['Перевод на русский','Translate to Russian','Переведи на русский с сохранением смысла, структуры и терминологии; неоднозначности пометь.','Translate to Russian while preserving meaning, structure and terminology; flag ambiguities.'],
['Перевод на английский','Translate to English','Переведи на естественный английский, не меняй факты и сохраняй тон.','Translate into natural English without changing facts or tone.'],
['Технический перевод','Technical translation','Сохрани единицы измерения, обозначения и профессиональную терминологию; предложи глоссарий сложных терминов.','Preserve units, symbols and professional terminology; provide a glossary of difficult terms.'],
['Грамматика','Grammar review','Исправь грамматику и объясни существенные исправления с короткими примерами.','Correct grammar and explain substantial changes with brief examples.'],
['Языковая практика','Language practice','Составь диалог по ситуации, полезные выражения и небольшое упражнение.','Create a situational dialogue, useful expressions and a short exercise.']
],
design:[
['Концепция интерфейса','Interface concept','Предложи оригинальное визуальное решение: структура, иерархия, цвета, состояния и доступность.','Propose an original visual solution: structure, hierarchy, colors, states and accessibility.'],
['UX-аудит','UX audit','Проверь понятность навигации, последовательность действий и доступность; предложи улучшения.','Review navigation clarity, action flow and accessibility; propose improvements.'],
['Промпт для изображения','Image prompt','Опиши оригинальный сюжет, композицию, свет, материалы и желаемое настроение.','Describe an original subject, composition, lighting, materials and intended mood.'],
['Визуальная концепция','Visual concept','Предложи несколько отличающихся художественных направлений с объяснением выбора.','Propose several distinct art directions and explain the choices.'],
['Цветовая палитра','Color palette','Подбери палитру с HEX-кодами, назначением цветов и проверкой читаемости.','Suggest a palette with HEX codes, color roles and legibility considerations.'],
['Типографика','Typography','Предложи иерархию заголовков, основного текста и подписей с учётом читаемости.','Propose a heading, body and caption hierarchy with legibility in mind.'],
['Макет страницы','Page layout','Составь структуру страницы с приоритетными действиями, расположением элементов и адаптацией к экрану.','Plan a page with priority actions, element arrangement and responsive behavior.'],
['Иллюстрация','Illustration brief','Сформулируй оригинальный сюжет, масштаб деталей, визуальные акценты и ограничения.','Describe an original subject, detail level, visual emphasis and constraints.'],
['Презентация','Presentation design','Предложи последовательность слайдов с одним основным тезисом и уместной визуализацией на каждом.','Suggest a slide sequence with one main point and an appropriate visual per slide.'],
['Дизайн-система','Design system','Определи токены цвета, типографику, интервалы, состояния компонентов и правила адаптации.','Define color tokens, typography, spacing, component states and responsiveness rules.']
],
data:[
['Очистка данных','Data cleaning','Определи пропуски, дубликаты и несогласованные типы; предложи правила преобразования без потери исходников.','Identify missing values, duplicates and inconsistent types; propose transformations without losing source data.'],
['Статистический обзор','Statistical overview','Опиши распределения, разброс и выбросы; не делай причинных выводов без оснований.','Describe distributions, variability and outliers; avoid unsupported causal claims.'],
['Таблица сравнения','Comparison table','Сформируй таблицу с понятными единицами, источниками и пометками отсутствующих значений.','Create a table with clear units, sources and missing-value markers.'],
['Визуализация данных','Data visualization','Выбери подходящий график по вопросу и типу данных; опиши оси, единицы и ограничения.','Choose a chart suited to the question and data type; describe axes, units and limitations.'],
['Проверка гипотезы','Hypothesis review','Сформулируй гипотезу, необходимые данные, метод проверки и ограничения интерпретации.','State the hypothesis, data required, verification method and interpretation limits.']
],
life:[
['План дня','Daily plan','Разбей дела на приоритеты с реалистичными сроками и временем на перерывы.','Prioritize tasks with realistic timing and breaks.'],
['План проекта','Project plan','Выдели этапы, зависимости, ресурсы, контрольные точки и риски.','Identify stages, dependencies, resources, milestones and risks.'],
['Список покупок','Shopping list','Сгруппируй необходимые покупки по категориям и отметь необязательные позиции.','Group needed purchases by category and flag optional items.'],
['Выбор товара','Product comparison','Определи критерии, сравни характеристики по предоставленным данным и обозначь недостающую информацию.','Define criteria, compare specifications from provided data and identify missing information.'],
['Подготовка к поездке','Trip preparation','Составь список подготовки, документов, вещей и вопросов для проверки перед поездкой.','Create a preparation checklist of documents, items and questions to verify before traveling.'],
['Организация файлов','File organization','Предложи понятную структуру папок, правила имён и безопасную последовательность переноса.','Suggest a clear folder structure, naming rules and a safe migration sequence.'],
['Мозговой штурм','Brainstorm','Предложи разные реалистичные идеи, сгруппируй их и выдели наиболее перспективные.','Suggest diverse realistic ideas, group them and identify promising ones.'],
['Решение проблемы','Problem solving','Определи проблему, возможные причины, варианты действий и критерии выбора.','Define the problem, possible causes, options and decision criteria.'],
['План разговора','Conversation plan','Помоги сформулировать цель, вопросы и уважительные способы обсуждения спорных моментов.','Formulate the goal, questions and respectful ways to discuss disagreements.'],
['Итоги недели','Weekly review','Сгруппируй завершённое, незавершённое и трудности; предложи следующие действия.','Group completed, unfinished and difficult items; suggest next actions.']
]};
export const library = Object.entries(groups).flatMap(([category,rows])=>rows.map(([ru,en,ruBody,enBody],i)=>({
 id:category+'-'+String(i+1).padStart(2,'0'), category, title:{ru,en}, body:{ru:ruBody+'\n\nЗадача: {{query}}',en:enBody+'\n\nTask: {{query}}'}
})));
