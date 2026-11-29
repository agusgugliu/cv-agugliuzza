-- Merge duplicate EN/ES posts into one row (Spanish primary, English translation).
-- ES row: 02c9efa6-9302-4268-96b4-be9393492b6a (slug volver-no-es-retroceder)
-- EN row to remove: 54d17188-afd1-402a-87cb-359126c6e17e (slug coming-back-is-not-going-back)

UPDATE public.portfolio_blog_posts
SET
  title = '✈️ Volver no es retroceder',
  excerpt = 'Por qué volví a Buenos Aires después de un año en Madrid: la familia, los amigos y lo que me dejaron Madrid y el MBA en IE.',
  content = '![Mesa larga al aire libre al atardecer con copas de vino, guirnaldas de luces y una parrilla de fondo](https://ryghzbtuxvsadkuuqjek.supabase.co/storage/v1/object/public/blog-images/1795965961398-ht7uzj.webp)

Hay una pregunta que escuché más veces en las últimas semanas que cualquier otra: "¿Y por qué volviste?"

El 22 de noviembre aterricé en Buenos Aires después de poco más de un año en Madrid. Me había ido para hacer el International MBA en IE Business School, y cuando terminé la cursada en julio empecé a pensar en serio qué quería hacer después, y desde dónde.

La respuesta corta es que no hay una sola razón. Fueron varias cosas del último tiempo las que me llevaron a decidirlo, aunque en el fondo era una idea que venía dando vueltas en mi cabeza hace rato. Esas cosas no la crearon, la terminaron de empujar.

Por eso, cuando alguien me lo pregunta con cara de "¿no es un paso atrás?", mi respuesta es siempre la misma: volver no es retroceder. Es empezar una etapa nueva con todo lo que aprendí en el camino.

### Por qué vuelvo

Cuando empecé a pensar en el después, puse todo en la balanza. Madrid me había dado un año increíble, pero había cosas de Buenos Aires que ninguna ciudad me podía reemplazar.

La principal es mi familia. Somos muy unidos, y estando lejos me di cuenta de cuánto pesan las cosas que parecen chicas: las cenas con toda la familia, con tíos, abuelos y primos alrededor de la mesa, las juntadas con mi ahijada, o ir a ver a River con mi papá y mi hermano. Y, sobre todo, estar cerca cuando pasa algo, bueno o malo. Son momentos que no se reemplazan con una videollamada.

Lo mismo me pasa con mis amigos. Los asados, las charlas que se estiran hasta tarde, compartir el día a día. En septiembre, en una visita corta, volví a jugar al fútbol con ellos. Fue un partido más, pero me fui con la sensación de que una parte mía seguía acá.

No fue una decisión de un día. Se fue armando de a poco, hasta que un día estuvo clara. Madrid me dio muchísimo, y de eso hablo más abajo. Pero hoy mi lugar es Buenos Aires.

### Lo que me llevo de Madrid

Si tengo que quedarme con una sola cosa de este año, no pasó en un aula. Pasó en el día a día, trabajando y conviviendo con gente de países, culturas y formas de pensar muy distintas a la mía.

Al principio cuesta. En un mismo equipo te encontrás con alguien que va directo al punto y con alguien que necesita dar contexto antes de opinar, con quien prefiere decidir rápido y con quien quiere analizar cada variable. Lo que para uno es obvio para otro no lo es tanto. Pero con el tiempo eso deja de ser un obstáculo y se convierte en lo más valioso: aprendés a escuchar distinto, a explicar mejor y a no dar nada por sentado. Es algo que no se aprende leyendo, solo haciendo.

Y en medio de todo eso apareció un grupo. Mi grupo chico del MBA, con los que más me uní durante el año y que hoy considero amigos. Compartimos trabajos, cenas, charlas largas y también los días en que extrañábamos casa. Estar lejos de mis amigos de Argentina deja un hueco, y ellos pudieron taparlo. Hoy seguimos hablando todos los días por teléfono y ya estamos planeando un reencuentro en algún otro lugar del mundo.

Madrid también me dio algo más personal: la experiencia de armar una vida desde cero en otra ciudad, con otros horarios, otras costumbres y sin la red de siempre. Eso te obliga a conocerte un poco más, y es algo que me voy a llevar siempre.

### Lo que me llevo del MBA

No fui a IE a aprender a liderar equipos. Eso lo vengo haciendo hace más de siete años. Fui a ver una empresa desde otro lugar: desde la estrategia, las finanzas y las operaciones, y no solo desde el producto o los datos, que era donde me había movido siempre.

Venía de años liderando equipos y proyectos, muy metido en el día a día pero con la mirada puesta en la gestión: prioridades, plazos, personas y resultados. Sabía cómo llevar un proyecto adelante. Lo que no siempre tenía era el marco para explicar por qué importaba a nivel estratégico, ni las herramientas para manejar el lado humano del cambio, que es donde muchos de estos proyectos se terminan cayendo.

La concentración en Digital Business me dejó una idea que hoy tengo muy clara: la transformación digital no es un problema de tecnología. Es un problema de personas y de estrategia que necesita tecnología para ejecutarse.

Salí del MBA con más preguntas que las que tenía al entrar. Pero son mejores preguntas, y eso, para mí, ya es mucho.

### Lo que sigue

Volver no significa cerrar la etapa de Madrid. Me la traigo conmigo, y en más lugares de los que pensaba: en la forma de trabajar con gente distinta, en la paciencia para escuchar antes de opinar, en cómo miro un problema antes de querer resolverlo. Y en un grupo de amigos repartido por el mundo con el que sigo hablando todos los días, como si no hubiera un océano en el medio.

También me traigo una lección que no esperaba. Irte te hace valorar de otra manera lo que dejaste. Cosas que antes daba por sentadas, como una cena familiar un domingo o un partido con amigos un miércoles a la noche, ahora las vivo distinto. No porque hayan cambiado, sino porque cambié yo.

Lo que cambia ahora es desde dónde. Después de un año afuera, vuelvo a Buenos Aires con más claridad sobre lo que quiero y sobre lo que me importa, y con ganas de construir lo que viene cerca de la gente que quiero.

Volver no es retroceder. Es elegir dónde poner todo lo que aprendí, y yo elegí hacerlo acá.
',
  lang = 'es',
  title_i18n = '✈️ Coming back is not going back',
  excerpt_i18n = 'Why I came back to Buenos Aires after a year in Madrid: family, friends, and what Madrid and the IE MBA left me with.',
  content_i18n = '![Long outdoor dinner table at sunset with wine glasses, string lights and a grill in the background](https://ryghzbtuxvsadkuuqjek.supabase.co/storage/v1/object/public/blog-images/1795965961398-ht7uzj.webp)

There''s one question I''ve heard more than any other over the past few weeks: "So why did you come back?"

On November 22 I landed in Buenos Aires after a little over a year in Madrid. I had moved there for the International MBA at IE Business School, and when I finished classes in July I started thinking seriously about what I wanted to do next, and where.

The short answer is that there isn''t just one reason. It was a few things over the last while that led me to the decision, although deep down it was an idea that had been going around in my head for a long time. Those things didn''t create it. They just gave it the final push.

So when someone asks me with that "isn''t that a step back?" look, my answer is always the same: coming back is not going back. It''s starting a new chapter with everything I learned along the way.

### Why I''m coming back

When I started thinking about what came next, I put everything on the scale. Madrid had given me an incredible year, but there were things about Buenos Aires that no other city could replace.

The main one is my family. We''re very close, and being far away made me realize how much the things that seem small really weigh: dinners with the whole family, with uncles, aunts, grandparents and cousins around the table, time with my goddaughter, or going to watch River with my dad and my brother. And above all, being close when something happens, good or bad. Those are moments a video call can''t replace.

It''s the same with my friends. The asados, the conversations that stretch late into the night, sharing everyday life. In September, on a short visit, I played football with them again. It was just another game, but I left with the feeling that part of me was still here.

It wasn''t a one-day decision. It took shape little by little, until one day it was clear. Madrid gave me a lot, and I''ll get to that below. But today my place is Buenos Aires.

### What I take from Madrid

If I had to keep just one thing from this year, it didn''t happen in a classroom. It happened day to day, working and living alongside people from countries, cultures and ways of thinking very different from mine.

It''s hard at first. On the same team you''ll find someone who goes straight to the point and someone who needs to give context before sharing an opinion, someone who prefers to decide fast and someone who wants to analyze every variable. What''s obvious to one person isn''t so obvious to another. But over time that stops being an obstacle and becomes the most valuable part: you learn to listen differently, to explain better and to take nothing for granted. It''s not something you learn by reading, only by doing.

And in the middle of all that, a group came together. My small group from the MBA, the people I grew closest to during the year and who I now consider friends. We shared projects, dinners, long conversations and also the days when we missed home. Being far from my friends in Argentina leaves a gap, and they were able to fill it. Today we still talk every day on the phone, and we''re already planning a reunion somewhere else in the world.

Madrid also gave me something more personal: the experience of building a life from scratch in another city, with different schedules, different customs and without the usual support network. That forces you to get to know yourself a little better, and it''s something I''ll always carry with me.

### What I take from the MBA

I didn''t go to IE to learn how to lead teams. I''ve been doing that for more than seven years. I went to see a company from a different angle: through strategy, finance and operations, not only through product or data, which is where I had always worked.

I came from years of leading teams and projects, very involved in the day to day but with my focus on management: priorities, deadlines, people and results. I knew how to move a project forward. What I didn''t always have was the framework to explain why it mattered at a strategic level, or the tools to handle the human side of change, which is where many of these projects end up falling apart.

The Digital Business concentration left me with an idea that''s now very clear to me: digital transformation isn''t a technology problem. It''s a people and strategy problem that requires technology to execute.

I left the MBA with more questions than I had when I started. But they''re better questions, and to me that''s already a lot.

### What comes next

Coming back doesn''t mean closing the Madrid chapter. I''m bringing it with me, in more places than I expected: in how I work with people who are different from me, in the patience to listen before giving an opinion, in how I look at a problem before trying to solve it. And in a group of friends spread around the world who I still talk to every day, as if there weren''t an ocean in between.

I''m also bringing back a lesson I didn''t expect. Leaving makes you value what you left behind in a different way. Things I used to take for granted, like a family dinner on a Sunday or a game with friends on a Wednesday night, I now experience differently. Not because they changed, but because I did.

What changes now is where I''m doing it from. After a year abroad, I''m back in Buenos Aires with more clarity about what I want and what matters to me, and ready to build what comes next close to the people I love.

Coming back is not going back. It''s choosing where to put everything I learned, and I chose to do it here.
',
  slug_i18n = 'coming-back-is-not-going-back',
  updated_at = now()
WHERE id = '02c9efa6-9302-4268-96b4-be9393492b6a';

DELETE FROM public.portfolio_blog_posts
WHERE id = '54d17188-afd1-402a-87cb-359126c6e17e';
