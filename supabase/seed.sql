-- =============================================================================
-- Seed content: five independent language courses (beginner → advanced).
--
--   Spanish  10 modules  Communication-first learning
--   French   10 modules  Pronunciation and immersion
--   Japanese 12 modules  Script-first structured learning
--   Italian  10 modules  Speaking and sentence-pattern learning
--   German   12 modules  Systematic grammar and structure
--
-- Safe to run more than once, on a fresh or an existing database:
-- - languages are upserted by id, so existing ids (and everything that
--   references them, like profiles.current_language_id) are kept
-- - each course's modules and lessons are replaced, never duplicated
--   (note: replacing lessons also removes their lesson_completions)
--
-- Lesson questions are not stored: they are AI-generated from `focus`.
-- Lesson slugs come from the title + position, so they're always unique.
-- =============================================================================

begin;

insert into public.languages (id, name, flag, tagline, greeting, position) values
  ('es', 'Spanish',  '🇪🇸', 'Communication-first learning',           '¡Hola',     1),
  ('fr', 'French',   '🇫🇷', 'Pronunciation and immersion',            'Bonjour',   2),
  ('ja', 'Japanese', '🇯🇵', 'Script-first structured learning',       'こんにちは', 3),
  ('it', 'Italian',  '🇮🇹', 'Speaking and sentence-pattern learning', 'Ciao',      4),
  ('de', 'German',   '🇩🇪', 'Systematic grammar and structure',       'Hallo',     5)
on conflict (id) do update set
  name     = excluded.name,
  flag     = excluded.flag,
  tagline  = excluded.tagline,
  greeting = excluded.greeting,
  position = excluded.position;

-- Remove the current curriculum (lessons are removed with their modules).
delete from public.modules where language_id in ('es', 'fr', 'ja', 'it', 'de');

insert into public.modules (language_id, slug, position, title, description, tagline)
select x.language_id,
       trim(both '-' from regexp_replace(lower(x.title), '[^a-z0-9]+', '-', 'g')),
       x.position, x.title, x.description, x.tagline
from (values
  -- Spanish
  ('es',  1, 'Spanish Foundations',               'Sounds, greetings & first words',      'Your first steps into Spanish.'),
  ('es',  2, 'Essential Everyday Vocabulary',     'Family, food, places & time',          'The words you’ll use every day.'),
  ('es',  3, 'Building Spanish Sentences',        'Pronouns, gender & word order',        'Put words together with confidence.'),
  ('es',  4, 'Everyday Conversations',            'Food, shopping, directions & plans',   'Handle everyday situations in Spanish.'),
  ('es',  5, 'Verbs and Daily Life',              'Present tense & routines',             'Talk about your life, day by day.'),
  ('es',  6, 'Listening and Comprehension',       'Questions, conversations & accents',   'Understand Spanish as it’s really spoken.'),
  ('es',  7, 'Reading and Writing',               'Messages, texts & descriptions',       'Read and write everyday Spanish.'),
  ('es',  8, 'Past and Future',                   'Every tense you need',                 'Talk about what was and what will be.'),
  ('es',  9, 'Developing Fluency',                'Opinions, emotions & connected ideas', 'Speak more freely and naturally.'),
  ('es', 10, 'Advanced Spanish Proficiency',      'Subjunctive, idioms & regions',        'Communicate with confidence anywhere.'),
  -- French
  ('fr',  1, 'French Sound System',               'Vowels, nasals & silent letters',      'Train your ear and mouth for French.'),
  ('fr',  2, 'First French Expressions',          'Names, origins & simple questions',    'Your first conversations in French.'),
  ('fr',  3, 'Essential French Vocabulary',       'Family, food, places & time',          'The words you need every day.'),
  ('fr',  4, 'French Grammar Foundations',        'Gender, articles & sentences',         'Understand how French sentences work.'),
  ('fr',  5, 'Listening Development',             'Sounds, connected speech & dialogues', 'Understand French as it’s really spoken.'),
  ('fr',  6, 'Everyday French',                   'Cafés, shops & social life',           'Live your day in French.'),
  ('fr',  7, 'French Verb Development',           'Present, past & future',               'Master the verbs that power French.'),
  ('fr',  8, 'Reading and Writing French',        'Messages, articles & emails',          'Read and write real French.'),
  ('fr',  9, 'Natural French Communication',      'Opinions, stories & idioms',           'Speak naturally and confidently.'),
  ('fr', 10, 'Advanced French Proficiency',       'Subjunctive, registers & fluency',     'Communicate fluently in any situation.'),
  -- Japanese
  ('ja',  1, 'Japanese Foundations',              'Writing, sounds & etiquette',          'Begin your Japanese journey.'),
  ('ja',  2, 'Hiragana',                          'Japan’s core script',                  'Read and write the first Japanese script.'),
  ('ja',  3, 'Katakana',                          'The script for foreign words',         'Read loanwords, names and menus.'),
  ('ja',  4, 'First Japanese Conversations',      'Introductions & simple questions',     'Start speaking Japanese.'),
  ('ja',  5, 'Japanese Sentence Structure',       'Word order & basic patterns',          'Understand how Japanese sentences work.'),
  ('ja',  6, 'Japanese Vocabulary and Daily Life','Family, food, time & places',          'The words that fill your day.'),
  ('ja',  7, 'Japanese Verbs',                    'Verb groups & forms',                  'Unlock the power of Japanese verbs.'),
  ('ja',  8, 'Japanese Particles',                'は, が, を, に, で & more',             'Master the small words that do big work.'),
  ('ja',  9, 'Kanji Development',                 'Characters with meaning',              'Unlock the building blocks of written Japanese.'),
  ('ja', 10, 'Social and Cultural Japanese',      'Politeness levels & etiquette',        'Speak appropriately in every situation.'),
  ('ja', 11, 'Japanese Reading and Listening',    'Mixed script & natural speech',        'Understand real Japanese.'),
  ('ja', 12, 'Advanced Japanese Proficiency',     'Complex grammar & keigo',              'Use Japanese confidently in the real world.'),
  -- Italian
  ('it',  1, 'Italian Pronunciation',             'Vowels, consonants & rhythm',          'Find the music of Italian.'),
  ('it',  2, 'First Italian Expressions',         'Introductions & simple questions',     'Your first Italian phrases.'),
  ('it',  3, 'Everyday Italian Vocabulary',       'Family, food, places & time',          'The words for everyday life.'),
  ('it',  4, 'Italian Grammar Foundations',       'Nouns, articles & agreement',          'Build a solid grammar base.'),
  ('it',  5, 'Verbs and Sentence Building',       'Essere, avere & conjugations',         'Unlock Italian verb patterns.'),
  ('it',  6, 'Speaking Italian',                  'Real everyday conversations',          'Talk your way through daily life.'),
  ('it',  7, 'Listening and Comprehension',       'Phrases, speakers & passages',         'Understand Italian as it’s spoken.'),
  ('it',  8, 'Italian Reading and Writing',       'Texts, messages & emails',             'Read and write everyday Italian.'),
  ('it',  9, 'Expanding Italian Expression',      'Past, future & opinions',              'Express more, more naturally.'),
  ('it', 10, 'Advanced Italian Proficiency',      'Subjunctive, idioms & regions',        'Speak Italian fluently and with flair.'),
  -- German
  ('de',  1, 'German Pronunciation',              'Alphabet, umlauts & stress',           'Get your mouth around German sounds.'),
  ('de',  2, 'German Foundations',                'Introductions & everyday basics',      'Your first German conversations.'),
  ('de',  3, 'Nouns and Articles',                'Gender, plurals & possessives',        'Every noun has a gender: learn the patterns.'),
  ('de',  4, 'German Sentence Construction',      'Word order & negation',                'Build sentences that click into place.'),
  ('de',  5, 'German Verbs',                      'Conjugation, modals & separables',     'Master the engine of German sentences.'),
  ('de',  6, 'The Four German Cases',             'Nominative to genitive',               'Understand who does what to whom.'),
  ('de',  7, 'German Vocabulary and Practical Life', 'Family, food, home & travel',       'The words for daily life.'),
  ('de',  8, 'Speaking and Listening',            'Real everyday conversations',          'Put your German to work.'),
  ('de',  9, 'German Sentence Expansion',         'Clauses & complex sentences',          'Build longer, richer sentences.'),
  ('de', 10, 'German Reading and Writing',        'Passages, emails & opinions',          'Read and write everyday German.'),
  ('de', 11, 'Confident German Communication',    'Past, plans & arguments',              'Speak German with confidence.'),
  ('de', 12, 'Advanced German Proficiency',       'Konjunktiv, passive & more',           'Communicate fluently in the real world.')
) as x (language_id, position, title, description, tagline);

insert into public.lessons (module_id, slug, position, title, subtitle, focus)
select m.id,
       trim(both '-' from regexp_replace(lower(x.title || ' ' || x.position), '[^a-z0-9]+', '-', 'g')),
       x.position, x.title, x.subtitle, x.focus
from (values
  -- ============================== Spanish ==============================
  -- 1. Spanish Foundations
  ('es', 1, 1, 'Spanish alphabet and pronunciation', 'Letters & sounds', 'The Spanish alphabet, letter names and how each letter is pronounced.'),
  ('es', 1, 2, 'Vowels and consonants', 'a, e, i, o, u & more', 'The five pure vowels and tricky consonants: ñ, rr, j, ll and the silent h.'),
  ('es', 1, 3, 'Greetings and introductions', 'Hola, buenos días', 'Greetings and goodbyes: hola, buenos días, buenas tardes, adiós, hasta luego.'),
  ('es', 1, 4, 'Introducing yourself', 'Me llamo…', 'Saying your name, where you are from and how you are: me llamo, soy de, estoy bien.'),
  ('es', 1, 5, 'Numbers, dates and time', 'Counting & telling time', 'Numbers 0–100, days, dates and telling the time: ¿qué hora es?'),
  ('es', 1, 6, 'Basic classroom expressions', 'Useful learner phrases', 'Learner phrases: no entiendo, ¿cómo se dice…?, más despacio, repita por favor.'),
  -- 2. Essential Everyday Vocabulary
  ('es', 2, 1, 'People and family', 'Who’s who', 'Family members and people: madre, padre, hermano, hijo, amigo.'),
  ('es', 2, 2, 'Food and drinks', 'What’s on the table', 'Common food and drink: agua, café, pan, fruta, carne, pescado.'),
  ('es', 2, 3, 'Colours and descriptions', 'Describing things', 'Colours and basic adjectives with gender agreement: rojo, grande, pequeño.'),
  ('es', 2, 4, 'Places and locations', 'Around town', 'Places in town and location words: banco, tienda, cerca de, al lado de.'),
  ('es', 2, 5, 'Days, months and seasons', 'The calendar', 'Days of the week, months of the year and the four seasons.'),
  ('es', 2, 6, 'Common everyday expressions', 'Useful phrases', 'Everyday expressions: por favor, gracias, de nada, perdón, vale, claro.'),
  -- 3. Building Spanish Sentences
  ('es', 3, 1, 'Subject pronouns', 'yo, tú, él, ella…', 'Subject pronouns, including usted, ustedes and vosotros.'),
  ('es', 3, 2, 'Nouns and gender', 'Masculine & feminine', 'Noun gender rules and common exceptions: el día, la mano, el problema.'),
  ('es', 3, 3, 'Articles and adjectives', 'el, la, un, una', 'Definite and indefinite articles, adjective agreement and position.'),
  ('es', 3, 4, 'Basic sentence structure', 'Subject, verb, object', 'Building simple sentences with subject–verb–object order.'),
  ('es', 3, 5, 'Questions and negatives', '¿…? & no', 'Forming questions with question words and negatives with no.'),
  ('es', 3, 6, 'Describing people and things', 'ser & adjectives', 'Describing appearance and personality with ser and adjectives.'),
  -- 4. Everyday Conversations
  ('es', 4, 1, 'Ordering food', 'At a restaurant', 'Ordering in a restaurant or café: quisiera, para mí, la cuenta por favor.'),
  ('es', 4, 2, 'Shopping and prices', '¿Cuánto cuesta?', 'Shopping phrases, sizes and asking prices.'),
  ('es', 4, 3, 'Asking for directions', 'Finding your way', 'Asking and following directions: ¿dónde está…?, a la derecha, todo recto.'),
  ('es', 4, 4, 'Making plans', 'Invitations', 'Inviting someone and arranging to meet: ¿quieres…?, quedamos a las…'),
  ('es', 4, 5, 'Talking about hobbies', 'Free time', 'Talking about free-time activities: me gusta leer, juego al fútbol.'),
  ('es', 4, 6, 'Everyday conversations', 'Putting it together', 'Combining greetings, questions and answers into natural everyday conversations.'),
  -- 5. Verbs and Daily Life
  ('es', 5, 1, 'Present-tense regular verbs', '-ar, -er & -ir', 'Conjugating regular -ar, -er and -ir verbs in the present tense.'),
  ('es', 5, 2, 'Important irregular verbs', 'ser, estar, ir, tener', 'Key irregular verbs: ser, estar, ir, tener, hacer, poder.'),
  ('es', 5, 3, 'Reflexive verbs', 'me, te, se…', 'Reflexive verbs and pronouns: levantarse, ducharse, llamarse.'),
  ('es', 5, 4, 'Daily routines', 'From morning to night', 'Describing a daily routine with reflexive verbs and time expressions.'),
  ('es', 5, 5, 'Expressing likes and dislikes', 'me gusta', 'Using gustar, encantar and interesar to express likes and dislikes.'),
  ('es', 5, 6, 'Talking about work and study', 'Jobs & school', 'Talking about jobs, workplaces and studies: trabajo de, estudio.'),
  -- 6. Listening and Comprehension
  ('es', 6, 1, 'Understanding spoken Spanish', 'Catching key words', 'Picking out key words and numbers from spoken Spanish.'),
  ('es', 6, 2, 'Recognising common expressions', 'Natural phrases', 'Recognising common spoken expressions and fillers: pues, bueno, o sea.'),
  ('es', 6, 3, 'Understanding questions', 'What are they asking?', 'Understanding common spoken questions and how to answer them.'),
  ('es', 6, 4, 'Following conversations', 'Who said what', 'Following short conversations between two speakers.'),
  ('es', 6, 5, 'Listening to longer passages', 'Getting the gist', 'Understanding the main idea and details of longer spoken passages.'),
  ('es', 6, 6, 'Understanding different accents', 'Spain & Latin America', 'Recognising pronunciation and vocabulary differences across Spain and Latin America.'),
  -- 7. Reading and Writing
  ('es', 7, 1, 'Reading short messages', 'Texts & notes', 'Reading short texts, notes and social media messages.'),
  ('es', 7, 2, 'Understanding paragraphs', 'Reading for meaning', 'Understanding the main idea and details of short paragraphs.'),
  ('es', 7, 3, 'Writing sentences', 'Clear & correct', 'Writing correct simple sentences with accents and Spanish punctuation (¿ ¡).'),
  ('es', 7, 4, 'Writing descriptions', 'People & places', 'Writing short descriptions of people, places and things.'),
  ('es', 7, 5, 'Reading everyday texts', 'Signs, menus & ads', 'Reading signs, menus, timetables and adverts.'),
  ('es', 7, 6, 'Writing personal messages', 'To friends & family', 'Writing informal messages, invitations and replies.'),
  -- 8. Past and Future
  ('es', 8, 1, 'Pretérito perfecto', 'He comido', 'Forming and using the present perfect: he hablado, has comido.'),
  ('es', 8, 2, 'Pretérito indefinido', 'Hablé, comí', 'The preterite for completed past actions, regular and irregular forms.'),
  ('es', 8, 3, 'Imperfect tense', 'Hablaba, comía', 'Using the imperfect for descriptions, habits and ongoing past actions.'),
  ('es', 8, 4, 'Future tense', 'Hablaré', 'Forming the simple future and using ir a + infinitive.'),
  ('es', 8, 5, 'Conditional tense', 'Hablaría', 'Forming the conditional for polite requests and hypotheticals.'),
  ('es', 8, 6, 'Describing past experiences and future plans', 'Bringing tenses together', 'Combining past and future tenses to talk about experiences and plans.'),
  -- 9. Developing Fluency
  ('es', 9, 1, 'Expressing opinions', 'Creo que…', 'Giving opinions: creo que, pienso que, en mi opinión, estoy de acuerdo.'),
  ('es', 9, 2, 'Giving explanations', 'Porque…', 'Explaining reasons and causes: porque, ya que, por eso, como.'),
  ('es', 9, 3, 'Connecting ideas', 'Linking words', 'Connectors: además, sin embargo, aunque, entonces, por lo tanto.'),
  ('es', 9, 4, 'Expressing emotions', 'How you feel', 'Talking about feelings: estoy contento, me preocupa, tengo miedo.'),
  ('es', 9, 5, 'Complex conversations', 'Longer exchanges', 'Holding longer conversations: agreeing, disagreeing and asking follow-up questions.'),
  ('es', 9, 6, 'Understanding natural Spanish', 'Real speech', 'Understanding fast, informal speech, slang and contractions.'),
  -- 10. Advanced Spanish Proficiency
  ('es', 10, 1, 'Subjunctive mood', 'Quiero que…', 'Present subjunctive forms and triggers: quiero que, es importante que, ojalá.'),
  ('es', 10, 2, 'Advanced grammar', 'Beyond the basics', 'Por vs para, relative pronouns and the imperfect subjunctive.'),
  ('es', 10, 3, 'Idioms and expressions', 'Speak like a native', 'Common Spanish idioms: estar en las nubes, costar un ojo de la cara.'),
  ('es', 10, 4, 'Regional Spanish variations', 'One language, many voices', 'Regional differences: vosotros vs ustedes, voseo and vocabulary changes.'),
  ('es', 10, 5, 'Advanced listening and reading', 'Real-world content', 'Understanding news, podcasts and authentic articles.'),
  ('es', 10, 6, 'Confident real-world communication', 'Final challenge', 'Handling complex real situations: complaints, negotiations and debates.'),

  -- ============================== French ==============================
  -- 1. French Sound System
  ('fr', 1, 1, 'French alphabet', 'Letters & names', 'The French alphabet and spelling your name aloud.'),
  ('fr', 1, 2, 'French vowel sounds', 'é, è, u & ou', 'Pure French vowel sounds, especially u vs ou and é vs è.'),
  ('fr', 1, 3, 'Nasal vowels', 'an, on, in, un', 'Recognising and producing the French nasal vowels.'),
  ('fr', 1, 4, 'Accents and pronunciation', 'é, è, ê, ç', 'Accent marks and how they change pronunciation: é, è, ê, à, ç.'),
  ('fr', 1, 5, 'Silent letters', 'What not to say', 'Silent final consonants, the silent e and the h muet.'),
  ('fr', 1, 6, 'Basic greetings', 'Bonjour & salut', 'Greetings and goodbyes: bonjour, bonsoir, salut, au revoir, à bientôt.'),
  -- 2. First French Expressions
  ('fr', 2, 1, 'Introducing yourself', 'Je m’appelle…', 'Introducing yourself: je m’appelle, je suis, enchanté.'),
  ('fr', 2, 2, 'Asking someone’s name', 'Comment tu t’appelles ?', 'Asking names formally and informally: comment vous appelez-vous ?'),
  ('fr', 2, 3, 'Saying where you are from', 'Je viens de…', 'Countries and nationalities: je viens de, je suis français / française.'),
  ('fr', 2, 4, 'Numbers and dates', 'Counting & calendars', 'Numbers 0–100, including soixante-dix and quatre-vingts, and saying dates.'),
  ('fr', 2, 5, 'Polite expressions', 'S’il vous plaît, merci', 'Politeness: s’il vous plaît, merci, pardon, excusez-moi, and tu vs vous.'),
  ('fr', 2, 6, 'Basic questions', 'Qui, quoi, où ?', 'Basic question words and questions with est-ce que.'),
  -- 3. Essential French Vocabulary
  ('fr', 3, 1, 'Family and relationships', 'La famille', 'Family members and relationships: mère, père, frère, ami, copain.'),
  ('fr', 3, 2, 'Food and drink', 'À table', 'Food and drink vocabulary: pain, fromage, eau, vin, café.'),
  ('fr', 3, 3, 'Colours and clothing', 'Couleurs & vêtements', 'Colours and clothing, with adjective agreement.'),
  ('fr', 3, 4, 'Places and transport', 'En ville', 'Places in town and transport: gare, métro, bus, boulangerie.'),
  ('fr', 3, 5, 'Time and weather', 'L’heure & la météo', 'Telling time and describing the weather: il fait beau, il pleut.'),
  ('fr', 3, 6, 'Everyday objects', 'Les objets', 'Common objects at home and on the go.'),
  -- 4. French Grammar Foundations
  ('fr', 4, 1, 'Noun gender', 'Masculin & féminin', 'Noun gender and the endings that help predict it.'),
  ('fr', 4, 2, 'Definite and indefinite articles', 'le, la, un, une', 'Definite, indefinite and partitive articles.'),
  ('fr', 4, 3, 'Subject pronouns', 'je, tu, il, on…', 'Subject pronouns, including on and vous.'),
  ('fr', 4, 4, 'Adjectives', 'Agreement & position', 'Adjective agreement and placement, including beau, nouveau and vieux.'),
  ('fr', 4, 5, 'Sentence structure', 'Building sentences', 'Basic French word order and building simple sentences.'),
  ('fr', 4, 6, 'Questions and negatives', 'ne… pas', 'Forming questions three ways and negatives with ne… pas.'),
  -- 5. Listening Development
  ('fr', 5, 1, 'Recognising French sounds', 'Sound by sound', 'Distinguishing similar French sounds by ear.'),
  ('fr', 5, 2, 'Understanding spoken phrases', 'Everyday speech', 'Understanding common spoken phrases at a natural pace.'),
  ('fr', 5, 3, 'Common connected speech', 'Liaison & elision', 'Liaison, elision and enchaînement in spoken French.'),
  ('fr', 5, 4, 'Understanding questions', 'What’s being asked?', 'Recognising spoken questions and question intonation.'),
  ('fr', 5, 5, 'Following short conversations', 'Who says what', 'Following short dialogues and picking out details.'),
  ('fr', 5, 6, 'Listening to natural French', 'Native speed', 'Understanding native-speed speech, the dropped ne and informal forms.'),
  -- 6. Everyday French
  ('fr', 6, 1, 'Ordering in cafés', 'Un café, s’il vous plaît', 'Ordering drinks and food in a café and paying the bill.'),
  ('fr', 6, 2, 'Shopping', 'Combien ça coûte ?', 'Shopping, sizes and asking prices.'),
  ('fr', 6, 3, 'Asking directions', 'Où est… ?', 'Asking for and following directions.'),
  ('fr', 6, 4, 'Talking about family', 'Ma famille', 'Describing your family and asking about other people’s.'),
  ('fr', 6, 5, 'Making arrangements', 'On se voit quand ?', 'Arranging to meet: on se retrouve à…, ça te dit ?'),
  ('fr', 6, 6, 'Everyday social conversations', 'Small talk', 'Small talk about weekends, work and the weather.'),
  -- 7. French Verb Development
  ('fr', 7, 1, 'Être and avoir', 'To be & to have', 'Present tense of être and avoir, and common expressions with avoir.'),
  ('fr', 7, 2, 'Regular -er verbs', 'parler, aimer', 'Present tense of regular -er verbs.'),
  ('fr', 7, 3, 'Regular -ir and -re verbs', 'finir, vendre', 'Present tense of regular -ir and -re verbs.'),
  ('fr', 7, 4, 'Common irregular verbs', 'aller, faire, prendre', 'Key irregular verbs: aller, faire, venir, prendre, pouvoir, vouloir.'),
  ('fr', 7, 5, 'Reflexive verbs', 'se lever', 'Reflexive verbs for daily routines: je me lève, je m’habille.'),
  ('fr', 7, 6, 'Past and future forms', 'Passé composé & futur', 'The passé composé, imparfait basics and the futur proche.'),
  -- 8. Reading and Writing French
  ('fr', 8, 1, 'Reading short messages', 'Texts & notes', 'Reading short texts, notes and social posts.'),
  ('fr', 8, 2, 'Understanding descriptions', 'People & places', 'Understanding written descriptions of people and places.'),
  ('fr', 8, 3, 'Writing simple paragraphs', 'Linking sentences', 'Writing short paragraphs about yourself and your day.'),
  ('fr', 8, 4, 'Reading articles', 'Simple news', 'Reading short, simplified articles.'),
  ('fr', 8, 5, 'Writing emails', 'Formal & informal', 'Writing informal and formal emails with the right openings and closings.'),
  ('fr', 8, 6, 'Expressing opinions in writing', 'À mon avis…', 'Writing opinions supported by reasons and examples.'),
  -- 9. Natural French Communication
  ('fr', 9, 1, 'Expressing opinions', 'Je pense que…', 'Giving and defending opinions: je pense que, je trouve que.'),
  ('fr', 9, 2, 'Giving reasons', 'Parce que…', 'Explaining reasons: parce que, car, puisque, donc.'),
  ('fr', 9, 3, 'Describing experiences', 'Tell your story', 'Telling stories with the passé composé and imparfait.'),
  ('fr', 9, 4, 'Using linking words', 'Connecteurs', 'Connectors: d’abord, ensuite, pourtant, cependant, en plus.'),
  ('fr', 9, 5, 'Idiomatic expressions', 'Expressions françaises', 'Common idioms: avoir le cafard, poser un lapin, coûter les yeux de la tête.'),
  ('fr', 9, 6, 'Understanding conversational French', 'Real speech', 'Understanding informal speech, slang and verlan basics.'),
  -- 10. Advanced French Proficiency
  ('fr', 10, 1, 'Subjunctive mood', 'Il faut que…', 'Present subjunctive forms and triggers: il faut que, bien que, avant que.'),
  ('fr', 10, 2, 'Advanced tense usage', 'Plus-que-parfait & more', 'The plus-que-parfait, conditionnel passé and futur antérieur.'),
  ('fr', 10, 3, 'Complex sentence structures', 'Relative pronouns', 'Relative pronouns dont and lequel, and complex clauses.'),
  ('fr', 10, 4, 'Formal and informal registers', 'Tu, vous & style', 'Switching between formal, standard and familiar French.'),
  ('fr', 10, 5, 'Advanced reading and listening', 'Authentic content', 'Understanding authentic articles, radio and podcasts.'),
  ('fr', 10, 6, 'Fluent communication', 'Final challenge', 'Debating, negotiating and handling complex real situations.'),

  -- ============================== Japanese ==============================
  -- 1. Japanese Foundations
  ('ja', 1, 1, 'Understanding Japanese writing', 'Three scripts', 'How hiragana, katakana and kanji work together in written Japanese.'),
  ('ja', 1, 2, 'Japanese pronunciation', 'The five vowels', 'The five vowels あ い う え お and basic Japanese sounds.'),
  ('ja', 1, 3, 'Japanese syllable structure', 'Mora & rhythm', 'Japanese syllables (mora) and the even rhythm of speech.'),
  ('ja', 1, 4, 'Long vowels', 'おばさん vs おばあさん', 'Long vowels and how vowel length changes meaning.'),
  ('ja', 1, 5, 'Double consonants', 'The small っ', 'Double consonants and the small っ pause: きって, がっこう.'),
  ('ja', 1, 6, 'Basic greetings and etiquette', 'こんにちは & bowing', 'Greetings and etiquette: こんにちは, ありがとう, すみません, and bowing.'),
  -- 2. Hiragana
  ('ja', 2, 1, 'Basic Hiragana characters', 'あ to ん', 'The 46 basic hiragana characters.'),
  ('ja', 2, 2, 'Hiragana vowel combinations', 'Vowel pairs', 'Reading vowel combinations and long vowels written in hiragana.'),
  ('ja', 2, 3, 'Dakuten and handakuten', 'が, ぱ & more', 'Voiced sounds with ゛ and ゜: が, ざ, だ, ば, ぱ.'),
  ('ja', 2, 4, 'Combined sounds', 'きゃ, しゅ, ちょ', 'Combined sounds (yōon) such as きゃ, しゅ and ちょ.'),
  ('ja', 2, 5, 'Small ゃ, ゅ and ょ', 'Small kana', 'Recognising small ゃ, ゅ, ょ and how they change a reading.'),
  ('ja', 2, 6, 'Reading and writing Hiragana', 'Putting it together', 'Reading and writing whole words in hiragana.'),
  -- 3. Katakana
  ('ja', 3, 1, 'Basic Katakana characters', 'ア to ン', 'The 46 basic katakana characters.'),
  ('ja', 3, 2, 'Katakana combinations', 'ファ, ティ & more', 'Katakana combinations for foreign sounds: ファ, ティ, ウィ.'),
  ('ja', 3, 3, 'Long vowel marks', 'The ー mark', 'The long vowel mark ー: コーヒー, ケーキ.'),
  ('ja', 3, 4, 'Foreign loanwords', 'Gairaigo', 'How English and other foreign words become katakana loanwords.'),
  ('ja', 3, 5, 'Common Katakana vocabulary', 'Everyday words', 'Common katakana words: テレビ, パン, ホテル, レストラン.'),
  ('ja', 3, 6, 'Reading and writing Katakana', 'Putting it together', 'Reading and writing katakana words, names and menu items.'),
  -- 4. First Japanese Conversations
  ('ja', 4, 1, 'Introducing yourself', 'はじめまして', 'Self-introduction: はじめまして, わたしは…です, よろしくおねがいします.'),
  ('ja', 4, 2, 'Saying hello and goodbye', 'Greetings for every time', 'Greetings and farewells: おはよう, こんばんは, さようなら, またね.'),
  ('ja', 4, 3, 'Asking simple questions', 'なん, どこ, だれ', 'Simple questions with なん, どこ, だれ and か.'),
  ('ja', 4, 4, 'Numbers and ages', 'いち, に, さん', 'Numbers 1–100 and saying your age: …さいです.'),
  ('ja', 4, 5, 'Countries and nationalities', '…じん', 'Countries and nationalities: アメリカじん, にほんじん.'),
  ('ja', 4, 6, 'Basic everyday conversations', 'Putting it together', 'Short everyday exchanges combining greetings, questions and answers.'),
  -- 5. Japanese Sentence Structure
  ('ja', 5, 1, 'Japanese word order', 'Verb at the end', 'Subject–object–verb word order.'),
  ('ja', 5, 2, 'Subject and topic', 'Topic first', 'The difference between the topic and the subject of a sentence.'),
  ('ja', 5, 3, 'は and が', 'Topic vs subject', 'When to use the particle は and when to use が.'),
  ('ja', 5, 4, 'Basic sentence patterns', 'XはYです', 'Core patterns: XはYです, XはYじゃないです, あります and います.'),
  ('ja', 5, 5, 'Questions using か', 'Adding か', 'Turning statements into questions with か.'),
  ('ja', 5, 6, 'Negative sentences', 'ません & じゃない', 'Negative forms: ません and じゃないです.'),
  -- 6. Japanese Vocabulary and Daily Life
  ('ja', 6, 1, 'Family members', 'Yours & others’', 'Family words, humble vs polite forms: はは / おかあさん.'),
  ('ja', 6, 2, 'Food and drinks', 'At the table', 'Food and drink vocabulary: ごはん, みず, おちゃ, さかな.'),
  ('ja', 6, 3, 'Time and dates', 'Hours, days & months', 'Telling time, days of the week and dates.'),
  ('ja', 6, 4, 'Places and directions', 'Where is it?', 'Places and directions: えき, みぎ, ひだり, まっすぐ.'),
  ('ja', 6, 5, 'School and work', 'がっこう & かいしゃ', 'School and work vocabulary.'),
  ('ja', 6, 6, 'Everyday activities', 'What you do', 'Everyday activity verbs: たべる, のむ, いく, みる, ねる.'),
  -- 7. Japanese Verbs
  ('ja', 7, 1, 'Understanding verb groups', 'る, う & irregular', 'The three verb groups and how to identify them.'),
  ('ja', 7, 2, 'Dictionary form', 'The base form', 'The dictionary (plain) form of verbs.'),
  ('ja', 7, 3, 'ます form', 'Polite verbs', 'Forming polite ます verbs from each verb group.'),
  ('ja', 7, 4, 'て form', 'Linking & requests', 'Forming the て-form and making requests with てください.'),
  ('ja', 7, 5, 'Past and negative forms', 'ました & ない', 'Past and negative verb forms, polite and plain.'),
  ('ja', 7, 6, 'Expressing ability and intention', 'できる & つもり', 'Ability with ことができる and the potential form; intention with つもり.'),
  -- 8. Japanese Particles
  ('ja', 8, 1, 'は and が', 'Topic vs subject', 'Practising the contrast between は and が in context.'),
  ('ja', 8, 2, 'を', 'Direct objects', 'Marking direct objects with を.'),
  ('ja', 8, 3, 'に and で', 'Time, place & action', 'に for time and destination; で for the place of an action and means.'),
  ('ja', 8, 4, 'へ and と', 'Direction & together', 'へ for direction; と for “with” and “and”.'),
  ('ja', 8, 5, 'の and も', 'Possession & also', 'の for possession and description; も for “also”.'),
  ('ja', 8, 6, 'Combining particles in sentences', 'Putting it together', 'Building full sentences that use several particles together.'),
  -- 9. Kanji Development
  ('ja', 9, 1, 'Understanding Kanji', 'Meaning & sound', 'What kanji are, radicals and how kanji combine into words.'),
  ('ja', 9, 2, 'Basic Kanji strokes', 'Stroke order', 'Basic strokes and stroke order rules.'),
  ('ja', 9, 3, 'Numbers and dates', '一, 二, 月, 日', 'Kanji for numbers, days and dates.'),
  ('ja', 9, 4, 'Common everyday Kanji', '人, 山, 学, 食', 'Common everyday kanji: 人, 大, 小, 山, 川, 学, 食.'),
  ('ja', 9, 5, 'Readings and meanings', 'On & kun', 'On’yomi and kun’yomi readings and how to choose between them.'),
  ('ja', 9, 6, 'Recognising Kanji in sentences', 'Kanji in context', 'Reading kanji in simple sentences with furigana support.'),
  -- 10. Social and Cultural Japanese
  ('ja', 10, 1, 'Polite speech', 'です & ます', 'Polite speech with です and ます, and when to use it.'),
  ('ja', 10, 2, 'Casual speech', 'Plain form', 'Casual plain-form speech with friends and family.'),
  ('ja', 10, 3, 'Honorific expressions', 'Sonkeigo & kenjōgo', 'An introduction to honorific and humble expressions.'),
  ('ja', 10, 4, 'Japanese etiquette', 'Manners & customs', 'Etiquette phrases: いただきます, ごちそうさま, おじゃまします.'),
  ('ja', 10, 5, 'Social situations', 'Visits, work & shops', 'Language for visiting someone’s home, the workplace and shops.'),
  ('ja', 10, 6, 'Appropriate language in different contexts', 'The right level', 'Choosing the right politeness level for each situation.'),
  -- 11. Japanese Reading and Listening
  ('ja', 11, 1, 'Reading simple passages', 'Short texts', 'Reading short, simple passages.'),
  ('ja', 11, 2, 'Understanding written conversations', 'Dialogues', 'Reading written dialogues and following who is speaking.'),
  ('ja', 11, 3, 'Listening to everyday Japanese', 'Daily speech', 'Understanding everyday spoken Japanese.'),
  ('ja', 11, 4, 'Understanding longer sentences', 'Breaking it down', 'Parsing longer sentences with modifiers and clauses.'),
  ('ja', 11, 5, 'Reading mixed-script passages', 'Kana & kanji', 'Reading passages that mix hiragana, katakana and kanji.'),
  ('ja', 11, 6, 'Following natural conversations', 'Native speed', 'Following natural, fast conversations.'),
  -- 12. Advanced Japanese Proficiency
  ('ja', 12, 1, 'Advanced grammar patterns', 'Beyond the basics', 'Patterns such as ようにする, ことにする, はずだ and わけだ.'),
  ('ja', 12, 2, 'Complex sentence structures', 'Clauses & modifiers', 'Relative clauses and complex sentence structures.'),
  ('ja', 12, 3, 'Passive and causative forms', 'される & させる', 'Passive, causative and causative-passive forms.'),
  ('ja', 12, 4, 'Keigo development', 'Business Japanese', 'Advanced keigo for business and formal situations.'),
  ('ja', 12, 5, 'Advanced reading and listening', 'Authentic content', 'Understanding news, articles and authentic audio.'),
  ('ja', 12, 6, 'Confident real-world Japanese', 'Final challenge', 'Handling complex real-world situations in Japanese.'),

  -- ============================== Italian ==============================
  -- 1. Italian Pronunciation
  ('it', 1, 1, 'Italian alphabet', 'Letters & names', 'The Italian alphabet and spelling words aloud.'),
  ('it', 1, 2, 'Vowel pronunciation', 'a, e, i, o, u', 'The five clear Italian vowels, including open and closed e and o.'),
  ('it', 1, 3, 'Consonant sounds', 'c, g, gli, gn', 'Soft and hard c and g, plus gli, gn and sc.'),
  ('it', 1, 4, 'Double consonants', 'pala vs palla', 'Pronouncing double consonants and why they change meaning.'),
  ('it', 1, 5, 'Stress and intonation', 'Where the beat falls', 'Word stress, accented final vowels and question intonation.'),
  ('it', 1, 6, 'Basic greetings', 'Ciao & buongiorno', 'Greetings: ciao, buongiorno, buonasera, arrivederci.'),
  -- 2. First Italian Expressions
  ('it', 2, 1, 'Introducing yourself', 'Mi chiamo…', 'Introducing yourself: mi chiamo, sono, piacere.'),
  ('it', 2, 2, 'Greetings and farewells', 'Formal & informal', 'Greetings and farewells for different times of day and situations.'),
  ('it', 2, 3, 'Asking names', 'Come ti chiami?', 'Asking names formally and informally: come si chiama?'),
  ('it', 2, 4, 'Polite expressions', 'Per favore, grazie', 'Politeness: per favore, grazie, prego, scusi, permesso.'),
  ('it', 2, 5, 'Numbers and ages', 'Quanti anni hai?', 'Numbers 0–100 and saying your age.'),
  ('it', 2, 6, 'Simple questions', 'Chi, cosa, dove?', 'Question words: chi, cosa, dove, quando, come, perché.'),
  -- 3. Everyday Italian Vocabulary
  ('it', 3, 1, 'Family and relationships', 'La famiglia', 'Family members and relationships.'),
  ('it', 3, 2, 'Food and drinks', 'A tavola', 'Food and drink vocabulary: pane, pasta, acqua, vino, caffè.'),
  ('it', 3, 3, 'Colours and clothing', 'Colori & vestiti', 'Colours and clothing, with adjective agreement.'),
  ('it', 3, 4, 'Places and transport', 'In città', 'Places in town and transport.'),
  ('it', 3, 5, 'Time and dates', 'Che ore sono?', 'Telling time, days, months and dates.'),
  ('it', 3, 6, 'Everyday objects', 'Gli oggetti', 'Everyday objects at home and on the go.'),
  -- 4. Italian Grammar Foundations
  ('it', 4, 1, 'Masculine and feminine nouns', '-o, -a & -e', 'Noun gender and typical endings.'),
  ('it', 4, 2, 'Definite articles', 'il, lo, la, i, gli, le', 'Choosing the right definite article.'),
  ('it', 4, 3, 'Indefinite articles', 'un, uno, una, un’', 'Choosing the right indefinite article.'),
  ('it', 4, 4, 'Adjective agreement', 'Matching nouns', 'Adjective agreement in gender and number.'),
  ('it', 4, 5, 'Singular and plural', 'Making plurals', 'Forming plurals of nouns and adjectives, and common irregular plurals.'),
  ('it', 4, 6, 'Basic sentence construction', 'Putting words together', 'Building simple sentences, questions and negatives with non.'),
  -- 5. Verbs and Sentence Building
  ('it', 5, 1, 'Essere and avere', 'To be & to have', 'Present tense of essere and avere, and expressions with avere.'),
  ('it', 5, 2, 'Regular -are verbs', 'parlare', 'Present tense of regular -are verbs.'),
  ('it', 5, 3, 'Regular -ere verbs', 'prendere', 'Present tense of regular -ere verbs.'),
  ('it', 5, 4, 'Regular -ire verbs', 'dormire & finire', 'Present tense of -ire verbs, including -isc- verbs.'),
  ('it', 5, 5, 'Common irregular verbs', 'andare, fare, volere', 'Key irregular verbs: andare, fare, venire, volere, potere, dovere.'),
  ('it', 5, 6, 'Reflexive verbs', 'mi chiamo', 'Reflexive verbs for daily routines: svegliarsi, vestirsi.'),
  -- 6. Speaking Italian
  ('it', 6, 1, 'Talking about yourself', 'Chi sono', 'Talking about yourself, your job and your interests.'),
  ('it', 6, 2, 'Describing family', 'La mia famiglia', 'Describing family members with possessives.'),
  ('it', 6, 3, 'Ordering food', 'Al ristorante', 'Ordering at a bar or restaurant: vorrei, il conto per favore.'),
  ('it', 6, 4, 'Shopping conversations', 'Quanto costa?', 'Shopping, sizes and asking prices.'),
  ('it', 6, 5, 'Asking for directions', 'Dov’è…?', 'Asking for and following directions.'),
  ('it', 6, 6, 'Making plans', 'Ci vediamo?', 'Inviting someone and arranging to meet.'),
  -- 7. Listening and Comprehension
  ('it', 7, 1, 'Recognising Italian sounds', 'Sound by sound', 'Distinguishing Italian sounds by ear, including double consonants.'),
  ('it', 7, 2, 'Understanding everyday phrases', 'Common speech', 'Understanding everyday spoken phrases.'),
  ('it', 7, 3, 'Following conversations', 'Who says what', 'Following short dialogues between speakers.'),
  ('it', 7, 4, 'Listening to descriptions', 'People & places', 'Understanding spoken descriptions of people and places.'),
  ('it', 7, 5, 'Understanding different speakers', 'Speed & accents', 'Understanding different voices, speeds and regional accents.'),
  ('it', 7, 6, 'Listening to longer passages', 'Getting the gist', 'Understanding the main ideas of longer passages.'),
  -- 8. Italian Reading and Writing
  ('it', 8, 1, 'Reading simple texts', 'Short texts', 'Reading short, simple texts.'),
  ('it', 8, 2, 'Understanding messages', 'Texts & notes', 'Understanding texts, notes and social posts.'),
  ('it', 8, 3, 'Writing sentences', 'Clear & correct', 'Writing correct simple sentences.'),
  ('it', 8, 4, 'Describing experiences', 'What happened', 'Writing about experiences in the past.'),
  ('it', 8, 5, 'Writing emails', 'Formal & informal', 'Writing informal and formal emails.'),
  ('it', 8, 6, 'Reading longer passages', 'Reading for detail', 'Reading longer passages for main ideas and detail.'),
  -- 9. Expanding Italian Expression
  ('it', 9, 1, 'Past tense: passato prossimo', 'Ho mangiato', 'Forming the passato prossimo with avere and essere.'),
  ('it', 9, 2, 'Imperfetto', 'Mangiavo', 'Using the imperfetto for habits and descriptions in the past.'),
  ('it', 9, 3, 'Future tense', 'Mangerò', 'Forming and using the simple future.'),
  ('it', 9, 4, 'Conditional mood', 'Vorrei', 'Forming the conditional for politeness and hypotheticals.'),
  ('it', 9, 5, 'Expressing opinions', 'Secondo me…', 'Giving and justifying opinions.'),
  ('it', 9, 6, 'Connecting complex ideas', 'Connettivi', 'Connectors: però, quindi, mentre, anche se, comunque.'),
  -- 10. Advanced Italian Proficiency
  ('it', 10, 1, 'Subjunctive mood', 'Penso che sia', 'Present subjunctive forms and the expressions that trigger it.'),
  ('it', 10, 2, 'Advanced grammar', 'Beyond the basics', 'Past subjunctive, hypothetical se clauses and the pronouns ci and ne.'),
  ('it', 10, 3, 'Pronoun combinations', 'Glielo, me lo', 'Combined object pronouns: me lo, te la, glielo.'),
  ('it', 10, 4, 'Idioms and expressions', 'Modi di dire', 'Common idioms: in bocca al lupo, avere le mani in pasta.'),
  ('it', 10, 5, 'Regional language variations', 'North to south', 'Regional accents, dialect words and variations across Italy.'),
  ('it', 10, 6, 'Fluent communication', 'Final challenge', 'Handling complex real situations fluently.'),

  -- ============================== German ==============================
  -- 1. German Pronunciation
  ('de', 1, 1, 'German alphabet', 'Letters & spelling', 'The German alphabet and spelling words aloud.'),
  ('de', 1, 2, 'Umlauts: ä, ö and ü', 'Changing vowels', 'Pronouncing ä, ö and ü and how they change meaning.'),
  ('de', 1, 3, 'The ß character', 'Eszett', 'When ß is used instead of ss and how it sounds.'),
  ('de', 1, 4, 'German consonants', 'ch, sch, w, z', 'Tricky consonants: ch, sch, w, v, z and r.'),
  ('de', 1, 5, 'Word stress', 'Where the beat falls', 'Word stress patterns, including compound nouns and prefixes.'),
  ('de', 1, 6, 'Basic greetings', 'Hallo & Guten Tag', 'Greetings: Hallo, Guten Morgen, Guten Tag, Tschüss, Auf Wiedersehen.'),
  -- 2. German Foundations
  ('de', 2, 1, 'Introducing yourself', 'Ich heiße…', 'Introducing yourself: ich heiße, ich bin, ich komme aus.'),
  ('de', 2, 2, 'Greetings and farewells', 'Formal & informal', 'Greetings and farewells, and when to use du or Sie.'),
  ('de', 2, 3, 'Numbers and ages', 'Wie alt bist du?', 'Numbers 0–100 and saying your age.'),
  ('de', 2, 4, 'Countries and nationalities', 'Woher kommst du?', 'Countries, nationalities and languages.'),
  ('de', 2, 5, 'Days and dates', 'Der Kalender', 'Days, months and dates.'),
  ('de', 2, 6, 'Basic questions', 'W-Fragen', 'Question words: wer, was, wo, wann, wie, warum.'),
  -- 3. Nouns and Articles
  ('de', 3, 1, 'Masculine, feminine and neuter', 'Three genders', 'The three genders and the endings that help predict them.'),
  ('de', 3, 2, 'Der, die and das', 'Definite articles', 'Using the definite articles der, die and das.'),
  ('de', 3, 3, 'Indefinite articles', 'ein & eine', 'Indefinite articles ein and eine, and the negative kein.'),
  ('de', 3, 4, 'Singular and plural nouns', 'Plural patterns', 'The main plural patterns of German nouns.'),
  ('de', 3, 5, 'Possessive articles', 'mein, dein, sein', 'Possessive articles: mein, dein, sein, ihr, unser, euer.'),
  ('de', 3, 6, 'Noun and article agreement', 'Making it match', 'Matching articles to noun gender and number.'),
  -- 4. German Sentence Construction
  ('de', 4, 1, 'Subject and verb', 'Conjugation basics', 'Matching the verb ending to the subject.'),
  ('de', 4, 2, 'Main clause word order', 'Time, manner, place', 'Main clause word order and the time–manner–place rule.'),
  ('de', 4, 3, 'Verb-second rule', 'The V2 rule', 'The conjugated verb always in second position in main clauses.'),
  ('de', 4, 4, 'Questions', 'Yes/no & W-questions', 'Forming yes/no questions and W-questions.'),
  ('de', 4, 5, 'Negation with nicht and kein', 'Saying no', 'When to use nicht and when to use kein.'),
  ('de', 4, 6, 'Basic sentence building', 'Putting it together', 'Building complete simple sentences.'),
  -- 5. German Verbs
  ('de', 5, 1, 'Regular verb conjugation', 'Present tense endings', 'Regular present tense verb endings.'),
  ('de', 5, 2, 'Irregular verbs', 'Stem changes', 'Stem-changing verbs: fahren, sehen, essen, nehmen.'),
  ('de', 5, 3, 'Sein and haben', 'To be & to have', 'Present tense of sein and haben.'),
  ('de', 5, 4, 'Modal verbs', 'können, müssen, wollen', 'Modal verbs and sentence structure with an infinitive at the end.'),
  ('de', 5, 5, 'Separable verbs', 'aufstehen, anrufen', 'Separable prefix verbs in sentences.'),
  ('de', 5, 6, 'Present and past tense', 'Präsens & Perfekt', 'The present tense and the Perfekt with haben and sein.'),
  -- 6. The Four German Cases
  ('de', 6, 1, 'Understanding grammatical cases', 'Why cases?', 'What cases are and how they show the role of a word in a sentence.'),
  ('de', 6, 2, 'Nominative case', 'The subject', 'The nominative case for the subject.'),
  ('de', 6, 3, 'Accusative case', 'The direct object', 'The accusative case: den, einen, and accusative prepositions.'),
  ('de', 6, 4, 'Dative case', 'The indirect object', 'The dative case: dem, der, den, and dative prepositions.'),
  ('de', 6, 5, 'Genitive case', 'Possession', 'The genitive case: des, der, and genitive prepositions.'),
  ('de', 6, 6, 'Articles and adjectives across cases', 'The full picture', 'Article and adjective endings across all four cases.'),
  -- 7. German Vocabulary and Practical Life
  ('de', 7, 1, 'Family and relationships', 'Die Familie', 'Family members and relationships.'),
  ('de', 7, 2, 'Food and shopping', 'Einkaufen', 'Food vocabulary and shopping phrases.'),
  ('de', 7, 3, 'Home and furniture', 'Zu Hause', 'Rooms and furniture.'),
  ('de', 7, 4, 'Work and education', 'Beruf & Schule', 'Jobs, workplaces and education.'),
  ('de', 7, 5, 'Travel and transport', 'Unterwegs', 'Transport, tickets and travel.'),
  ('de', 7, 6, 'Time and everyday activities', 'Der Alltag', 'Telling time and talking about everyday activities.'),
  -- 8. Speaking and Listening
  ('de', 8, 1, 'Introducing yourself naturally', 'Beyond the basics', 'Natural self-introductions with details about work and hobbies.'),
  ('de', 8, 2, 'Everyday conversations', 'Small talk', 'Small talk about the weather, weekends and plans.'),
  ('de', 8, 3, 'Ordering food', 'Im Restaurant', 'Ordering food and paying: ich hätte gern, zahlen bitte.'),
  ('de', 8, 4, 'Asking directions', 'Wo ist…?', 'Asking for and following directions.'),
  ('de', 8, 5, 'Making arrangements', 'Termine', 'Making appointments and arrangements.'),
  ('de', 8, 6, 'Understanding spoken German', 'Native speed', 'Understanding natural spoken German.'),
  -- 9. German Sentence Expansion
  ('de', 9, 1, 'Coordinating conjunctions', 'und, aber, denn', 'Coordinating conjunctions that keep normal word order: und, aber, oder, denn.'),
  ('de', 9, 2, 'Subordinate clauses', 'weil, dass, wenn', 'Subordinate clauses with weil, dass, wenn and ob.'),
  ('de', 9, 3, 'Verb-final structures', 'Verb to the end', 'Verb-final word order in subordinate clauses.'),
  ('de', 9, 4, 'Relative clauses', 'der, die, das', 'Relative clauses with relative pronouns.'),
  ('de', 9, 5, 'Infinitive constructions', 'zu + infinitive', 'Infinitive clauses with zu, um… zu and ohne… zu.'),
  ('de', 9, 6, 'Complex sentence building', 'Putting it together', 'Combining clauses into complex sentences.'),
  -- 10. German Reading and Writing
  ('de', 10, 1, 'Reading short passages', 'Short texts', 'Reading short, simple passages.'),
  ('de', 10, 2, 'Understanding messages', 'Texts & notes', 'Understanding texts, notes and messages.'),
  ('de', 10, 3, 'Writing descriptions', 'People & places', 'Writing descriptions of people and places.'),
  ('de', 10, 4, 'Writing emails', 'Formal & informal', 'Writing formal and informal emails.'),
  ('de', 10, 5, 'Reading articles', 'Simple news', 'Reading short articles.'),
  ('de', 10, 6, 'Expressing opinions', 'Ich finde, dass…', 'Writing opinions supported by reasons.'),
  -- 11. Confident German Communication
  ('de', 11, 1, 'Talking about past experiences', 'Perfekt & Präteritum', 'Talking about the past with the Perfekt and Präteritum.'),
  ('de', 11, 2, 'Discussing future plans', 'werden & Präsens', 'Talking about plans with werden and the present tense.'),
  ('de', 11, 3, 'Expressing opinions and arguments', 'Meiner Meinung nach', 'Giving opinions and arguing a point.'),
  ('de', 11, 4, 'Giving explanations', 'Erklären', 'Explaining reasons and processes clearly.'),
  ('de', 11, 5, 'Idiomatic expressions', 'Redewendungen', 'Common idioms: Daumen drücken, Tomaten auf den Augen haben.'),
  ('de', 11, 6, 'Natural conversations', 'Real speech', 'Holding longer, natural conversations.'),
  -- 12. Advanced German Proficiency
  ('de', 12, 1, 'Konjunktiv I and II', 'Wishes & reported speech', 'Konjunktiv II for wishes and politeness; Konjunktiv I for reported speech.'),
  ('de', 12, 2, 'Passive voice', 'werden & sein', 'Forming the passive with werden and the state passive with sein.'),
  ('de', 12, 3, 'Advanced case usage', 'Case nuances', 'Genitive prepositions, n-nouns and verbs that take specific cases.'),
  ('de', 12, 4, 'Advanced adjective declension', 'Strong, weak & mixed', 'Strong, weak and mixed adjective endings.'),
  ('de', 12, 5, 'Complex grammar structures', 'Beyond the basics', 'Extended participle phrases, nominalisation and complex word order.'),
  ('de', 12, 6, 'Fluent real-world communication', 'Final challenge', 'Handling complex real-world situations fluently.')
) as x (language_id, module_position, position, title, subtitle, focus)
join public.modules m
  on m.language_id = x.language_id and m.position = x.module_position;

commit;
