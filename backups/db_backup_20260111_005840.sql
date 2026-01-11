--
-- PostgreSQL database dump
--

\restrict mcDoc3fDKCA2JcYcLLcVeN4BPTM6tmKk87dhL7EiHePDWfgbAHjl0t9zmJaLwSR

-- Dumped from database version 15.15
-- Dumped by pg_dump version 15.15

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

--
-- Name: public; Type: SCHEMA; Schema: -; Owner: noname
--

-- *not* creating schema, since initdb creates it


ALTER SCHEMA public OWNER TO noname;

--
-- Name: SCHEMA public; Type: COMMENT; Schema: -; Owner: noname
--

COMMENT ON SCHEMA public IS '';


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: Account; Type: TABLE; Schema: public; Owner: noname
--

CREATE TABLE public."Account" (
    id text NOT NULL,
    "userId" text NOT NULL,
    type text NOT NULL,
    provider text NOT NULL,
    "providerAccountId" text NOT NULL,
    refresh_token text,
    access_token text,
    expires_at integer,
    token_type text,
    scope text,
    id_token text,
    session_state text
);


ALTER TABLE public."Account" OWNER TO noname;

--
-- Name: Category; Type: TABLE; Schema: public; Owner: noname
--

CREATE TABLE public."Category" (
    id text NOT NULL,
    slug text NOT NULL,
    name text NOT NULL,
    icon text,
    "order" integer DEFAULT 0 NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Category" OWNER TO noname;

--
-- Name: CookieConsent; Type: TABLE; Schema: public; Owner: noname
--

CREATE TABLE public."CookieConsent" (
    id text NOT NULL,
    "userId" text NOT NULL,
    necessary boolean DEFAULT true NOT NULL,
    analytics boolean DEFAULT false NOT NULL,
    marketing boolean DEFAULT false NOT NULL,
    "consentDate" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."CookieConsent" OWNER TO noname;

--
-- Name: ErrorLog; Type: TABLE; Schema: public; Owner: noname
--

CREATE TABLE public."ErrorLog" (
    id text NOT NULL,
    level text NOT NULL,
    message text NOT NULL,
    stack text,
    context text,
    "userId" text,
    endpoint text,
    "userAgent" text,
    "ipAddress" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."ErrorLog" OWNER TO noname;

--
-- Name: Favorite; Type: TABLE; Schema: public; Owner: noname
--

CREATE TABLE public."Favorite" (
    id text NOT NULL,
    "userId" text NOT NULL,
    "recommendationId" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."Favorite" OWNER TO noname;

--
-- Name: NotificationSettings; Type: TABLE; Schema: public; Owner: noname
--

CREATE TABLE public."NotificationSettings" (
    id text NOT NULL,
    "userId" text NOT NULL,
    "emailNotifications" boolean DEFAULT true NOT NULL,
    "pushNotifications" boolean DEFAULT true NOT NULL,
    "smsNotifications" boolean DEFAULT false NOT NULL,
    "marketingEmails" boolean DEFAULT false NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."NotificationSettings" OWNER TO noname;

--
-- Name: PageViewLog; Type: TABLE; Schema: public; Owner: noname
--

CREATE TABLE public."PageViewLog" (
    id text NOT NULL,
    "userId" text,
    "sessionId" text,
    page text NOT NULL,
    "ipAddress" text,
    "userAgent" text,
    referer text,
    "viewedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."PageViewLog" OWNER TO noname;

--
-- Name: Purchase; Type: TABLE; Schema: public; Owner: noname
--

CREATE TABLE public."Purchase" (
    id text NOT NULL,
    "userId" text NOT NULL,
    "recommendationId" text NOT NULL,
    amount double precision NOT NULL,
    status text DEFAULT 'completed'::text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."Purchase" OWNER TO noname;

--
-- Name: Recommendation; Type: TABLE; Schema: public; Owner: noname
--

CREATE TABLE public."Recommendation" (
    id text NOT NULL,
    title text NOT NULL,
    description text NOT NULL,
    "isPaid" boolean DEFAULT false NOT NULL,
    price double precision,
    city text,
    district text,
    category text NOT NULL,
    "categoryId" text,
    subcategory text,
    "subcategoryId" text,
    images text[],
    "sourceLink" text,
    latitude double precision,
    longitude double precision,
    "googleMapsLink" text,
    "customFields" jsonb,
    status text DEFAULT 'active'::text NOT NULL,
    "adminStatus" text,
    "adminReason" text,
    "adminActionAt" timestamp(3) without time zone,
    "adminActionBy" text,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "userId" text NOT NULL,
    "requestId" text
);


ALTER TABLE public."Recommendation" OWNER TO noname;

--
-- Name: RecommendationRequest; Type: TABLE; Schema: public; Owner: noname
--

CREATE TABLE public."RecommendationRequest" (
    id text NOT NULL,
    title text NOT NULL,
    description text NOT NULL,
    category text NOT NULL,
    "categoryId" text,
    subcategory text,
    "subcategoryId" text,
    city text,
    district text,
    budget double precision,
    "isPublic" boolean DEFAULT true NOT NULL,
    status text DEFAULT 'open'::text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL,
    "requesterId" text NOT NULL,
    "targetUserId" text
);


ALTER TABLE public."RecommendationRequest" OWNER TO noname;

--
-- Name: RecommendationViewLog; Type: TABLE; Schema: public; Owner: noname
--

CREATE TABLE public."RecommendationViewLog" (
    id text NOT NULL,
    "recommendationId" text NOT NULL,
    "userId" text,
    "sessionId" text,
    "ipAddress" text,
    "userAgent" text,
    "viewedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."RecommendationViewLog" OWNER TO noname;

--
-- Name: Session; Type: TABLE; Schema: public; Owner: noname
--

CREATE TABLE public."Session" (
    id text NOT NULL,
    "sessionToken" text NOT NULL,
    "userId" text NOT NULL,
    expires timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Session" OWNER TO noname;

--
-- Name: Subcategory; Type: TABLE; Schema: public; Owner: noname
--

CREATE TABLE public."Subcategory" (
    id text NOT NULL,
    slug text NOT NULL,
    name text NOT NULL,
    "order" integer DEFAULT 0 NOT NULL,
    "isActive" boolean DEFAULT true NOT NULL,
    "categoryId" text NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."Subcategory" OWNER TO noname;

--
-- Name: User; Type: TABLE; Schema: public; Owner: noname
--

CREATE TABLE public."User" (
    id text NOT NULL,
    name text NOT NULL,
    email text NOT NULL,
    phone text,
    password text,
    "emailVerified" timestamp(3) without time zone,
    "phoneVerified" timestamp(3) without time zone,
    image text,
    score double precision DEFAULT 0.0 NOT NULL,
    "isAdmin" boolean DEFAULT false NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updatedAt" timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."User" OWNER TO noname;

--
-- Name: VerificationCode; Type: TABLE; Schema: public; Owner: noname
--

CREATE TABLE public."VerificationCode" (
    id text NOT NULL,
    type text NOT NULL,
    value text NOT NULL,
    code text NOT NULL,
    "expiresAt" timestamp(3) without time zone NOT NULL,
    "createdAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    verified boolean DEFAULT false NOT NULL
);


ALTER TABLE public."VerificationCode" OWNER TO noname;

--
-- Name: VerificationToken; Type: TABLE; Schema: public; Owner: noname
--

CREATE TABLE public."VerificationToken" (
    identifier text NOT NULL,
    token text NOT NULL,
    expires timestamp(3) without time zone NOT NULL
);


ALTER TABLE public."VerificationToken" OWNER TO noname;

--
-- Name: ViewHistory; Type: TABLE; Schema: public; Owner: noname
--

CREATE TABLE public."ViewHistory" (
    id text NOT NULL,
    "userId" text NOT NULL,
    "recommendationId" text NOT NULL,
    "viewedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."ViewHistory" OWNER TO noname;

--
-- Name: VisitorLog; Type: TABLE; Schema: public; Owner: noname
--

CREATE TABLE public."VisitorLog" (
    id text NOT NULL,
    "userId" text,
    "sessionId" text,
    "ipAddress" text,
    "userAgent" text,
    referer text,
    page text NOT NULL,
    "visitedAt" timestamp(3) without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);


ALTER TABLE public."VisitorLog" OWNER TO noname;

--
-- Name: _prisma_migrations; Type: TABLE; Schema: public; Owner: noname
--

CREATE TABLE public._prisma_migrations (
    id character varying(36) NOT NULL,
    checksum character varying(64) NOT NULL,
    finished_at timestamp with time zone,
    migration_name character varying(255) NOT NULL,
    logs text,
    rolled_back_at timestamp with time zone,
    started_at timestamp with time zone DEFAULT now() NOT NULL,
    applied_steps_count integer DEFAULT 0 NOT NULL
);


ALTER TABLE public._prisma_migrations OWNER TO noname;

--
-- Data for Name: Account; Type: TABLE DATA; Schema: public; Owner: noname
--

COPY public."Account" (id, "userId", type, provider, "providerAccountId", refresh_token, access_token, expires_at, token_type, scope, id_token, session_state) FROM stdin;
\.


--
-- Data for Name: Category; Type: TABLE DATA; Schema: public; Owner: noname
--

COPY public."Category" (id, slug, name, icon, "order", "isActive", "createdAt", "updatedAt") FROM stdin;
cmk8ugl2w0000qzvubcvs37s2	products	Ürünler	🛍️	1	t	2026-01-10 21:55:48.537	2026-01-10 21:55:48.537
cmk8ugl3b000bqzvudh8kyeqs	books-media	Kitap & Medya	📚	2	t	2026-01-10 21:55:48.551	2026-01-10 21:55:48.551
cmk8ugl3g000kqzvu5qamj034	services	Hizmetler	🔧	3	t	2026-01-10 21:55:48.557	2026-01-10 21:55:48.557
cmk8ugl3m000vqzvubff11r44	places	Mekan	📍	4	t	2026-01-10 21:55:48.562	2026-01-10 21:55:48.562
cmk8ugl3r0016qzvukw34nhwo	listing-recommendations	İlan Önerileri	🚗	5	t	2026-01-10 21:55:48.568	2026-01-10 21:55:48.568
cmk8ugl3x001fqzvurgr0y618	other	Diğer	💡	6	t	2026-01-10 21:55:48.574	2026-01-10 21:55:48.574
\.


--
-- Data for Name: CookieConsent; Type: TABLE DATA; Schema: public; Owner: noname
--

COPY public."CookieConsent" (id, "userId", necessary, analytics, marketing, "consentDate", "updatedAt") FROM stdin;
\.


--
-- Data for Name: ErrorLog; Type: TABLE DATA; Schema: public; Owner: noname
--

COPY public."ErrorLog" (id, level, message, stack, context, "userId", endpoint, "userAgent", "ipAddress", "createdAt") FROM stdin;
\.


--
-- Data for Name: Favorite; Type: TABLE DATA; Schema: public; Owner: noname
--

COPY public."Favorite" (id, "userId", "recommendationId", "createdAt") FROM stdin;
\.


--
-- Data for Name: NotificationSettings; Type: TABLE DATA; Schema: public; Owner: noname
--

COPY public."NotificationSettings" (id, "userId", "emailNotifications", "pushNotifications", "smsNotifications", "marketingEmails", "createdAt", "updatedAt") FROM stdin;
\.


--
-- Data for Name: PageViewLog; Type: TABLE DATA; Schema: public; Owner: noname
--

COPY public."PageViewLog" (id, "userId", "sessionId", page, "ipAddress", "userAgent", referer, "viewedAt") FROM stdin;
cmk8ugrx90001d33hc29irbbg	\N	session_1768075675222_o8gfd2aarzb	/	::1	Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	https://accounts.google.com/	2026-01-10 21:55:57.405
cmk8uguli0003d33hqsi7ck84	\N	session_1768075675222_o8gfd2aarzb	/	::1	Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	https://accounts.google.com/	2026-01-10 21:56:00.871
cmk8ugw640005d33hbqfwwpva	\N	session_1768075675222_o8gfd2aarzb	/	::1	Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	https://accounts.google.com/	2026-01-10 21:56:02.908
cmk8ugxvo0007d33h9nk5cmeu	\N	session_1768075675222_o8gfd2aarzb	/login	::1	Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	https://accounts.google.com/	2026-01-10 21:56:05.125
cmk8uh4f60009d33hefq6wm1d	\N	session_1768075675222_o8gfd2aarzb	/	::1	Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	https://accounts.google.com/	2026-01-10 21:56:13.603
cmk8uh6dy000bd33ht7by7awi	\N	session_1768075675222_o8gfd2aarzb	/favorites	::1	Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	https://accounts.google.com/	2026-01-10 21:56:16.151
cmk8uh6yr000dd33hnhsg32t4	\N	session_1768075675222_o8gfd2aarzb	/requests	::1	Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	https://accounts.google.com/	2026-01-10 21:56:16.899
cmk8uh8mn000fd33h0kn730uy	\N	session_1768075675222_o8gfd2aarzb	/my-recommendations	::1	Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	https://accounts.google.com/	2026-01-10 21:56:19.056
cmk8uhjho000hd33htrzzepd5	\N	session_1768075675222_o8gfd2aarzb	/	::1	Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	https://accounts.google.com/	2026-01-10 21:56:33.133
cmk8uhku2000jd33hnsc7xsri	\N	session_1768075675222_o8gfd2aarzb	/	::1	Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	\N	2026-01-10 21:56:34.875
cmk8uhoqv000ld33hg0t2opzw	\N	session_1768075675222_o8gfd2aarzb	/	::1	Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	http://localhost:3000/	2026-01-10 21:56:39.944
cmk8uhpd6000nd33hfpwllum3	\N	session_1768075675222_o8gfd2aarzb	/login	::1	Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36	http://localhost:3000/	2026-01-10 21:56:40.746
\.


--
-- Data for Name: Purchase; Type: TABLE DATA; Schema: public; Owner: noname
--

COPY public."Purchase" (id, "userId", "recommendationId", amount, status, "createdAt") FROM stdin;
\.


--
-- Data for Name: Recommendation; Type: TABLE DATA; Schema: public; Owner: noname
--

COPY public."Recommendation" (id, title, description, "isPaid", price, city, district, category, "categoryId", subcategory, "subcategoryId", images, "sourceLink", latitude, longitude, "googleMapsLink", "customFields", status, "adminStatus", "adminReason", "adminActionAt", "adminActionBy", "createdAt", "updatedAt", "userId", "requestId") FROM stdin;
1	Beeves Diner Ataşehir - Hamburgerleri Harika, Fiyatları Uygun	Ataşehir'deki Beeves Diner'ı kesinlikle denemenizi öneriyorum. Hamburgerleri harika ve fiyatları uygun. Özellikle hafta sonu kahvaltıları çok güzel. Kalabalık olmadan rahatça yemek yiyebilirsiniz.	f	\N	İstanbul	Ataşehir	places	\N	restaurants	\N	{https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200}	\N	\N	\N	\N	\N	active	\N	\N	\N	\N	2026-01-10 21:55:44.971	2026-01-10 21:55:44.971	omer-yasir	\N
2	BMW 3 Serisi Kupon Araç Önerisi	Sahibinden.com'da gördüğüm bu BMW 3 Serisi ilanını öneriyorum. Model, yıl, km bilgisi, fiyat, konum ve ilan linki öneride. Piyasaya göre çok uygun fiyat, galerici arkadaşlar için harika bir fırsat.	t	49	İstanbul	Kadıköy	listing-recommendations	\N	vehicle-listings	\N	{https://images.unsplash.com/photo-1560958089-b8a1929cea89?w=1200}	https://www.sahibinden.com/ilan/123456	\N	\N	\N	\N	active	\N	\N	\N	\N	2026-01-10 21:55:44.977	2026-01-10 21:55:44.977	ayse-demir	\N
3	Zara İstiklal Kupon İndirim Önerisi	İstiklal Caddesi'ndeki Zara mağazasında bugün özel bir indirim fırsatı var! Hangi ürünlerde, tam indirim oranları ve nasıl ulaşacağınız detayları öneride. Sadece bugün geçerli, kaçırmayın.	t	29	İstanbul	Beyoğlu	places	\N	stores	\N	{https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200}	\N	\N	\N	\N	\N	active	\N	\N	\N	\N	2026-01-10 21:55:44.981	2026-01-10 21:55:44.981	mehmet-kaya	\N
4	Mado Nişantaşı - Yaz Aylarında Harika Mola Yeri	Nişantaşı'daki Mado Dondurma şubesini öneriyorum. Özellikle yaz aylarında harika bir mola yeri. Dondurmaları gerçekten çok lezzetli ve çeşitleri çok. Alışveriş sonrası güzel bir dinlenme noktası.	f	\N	İstanbul	Nişantaşı	places	\N	restaurants	\N	{https://images.unsplash.com/photo-1563805042-7684c019e1cb?w=1200}	\N	\N	\N	\N	\N	active	\N	\N	\N	\N	2026-01-10 21:55:44.984	2026-01-10 21:55:44.984	zeynep-oz	\N
5	Fitness First Beyoğlu - İyi Ekipman, Temiz, Uygun Fiyat	Beyoğlu'daki Fitness First spor salonunu öneriyorum. Ekipmanları çok iyi, temiz ve personel çok yardımcı. Aylık üyelik fiyatları da uygun. Özellikle sabah saatlerinde daha sakin oluyor.	f	\N	İstanbul	Beyoğlu	services	\N	health-fitness	\N	{https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200}	\N	\N	\N	\N	\N	active	\N	\N	\N	\N	2026-01-10 21:55:44.986	2026-01-10 21:55:44.986	can-yildiz	\N
6	Kadıköy Kupon Daire Önerisi	Kadıköy'de çok güzel bir daire ilanı gördüm. Oda sayısı, tam fiyat, adres, kat bilgisi, özellikler ve ilan linki öneride. Deniz manzaralı, yeni yapı, çok temiz ve fiyatı bölgeye göre çok uygun. Ev arayanlar için harika bir fırsat.	t	79	İstanbul	Kadıköy	listing-recommendations	\N	real-estate-listings	\N	{https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200}	https://www.sahibinden.com/ilan/789012	\N	\N	\N	\N	active	\N	\N	\N	\N	2026-01-10 21:55:44.988	2026-01-10 21:55:44.988	elif-sahin	\N
7	Kempinski Hotel Bodrum - Mükemmel Hizmet, Güzel Deniz	Bodrum'daki Kempinski Hotel'i öneriyorum. Tatil için harika bir yer, denizi çok güzel ve hizmet kalitesi mükemmel. Özellikle yaz aylarında çok keyifli. Spa ve restoranları da çok iyi.	f	\N	Muğla	Bodrum	places	\N	vacation	\N	{https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200}	\N	\N	\N	\N	\N	active	\N	\N	\N	\N	2026-01-10 21:55:44.99	2026-01-10 21:55:44.99	burak-arslan	\N
8	Mercedes C Serisi Kupon Araç Önerisi	Sahibinden.com'da gördüğüm bu Mercedes C Serisi ilanını öneriyorum. Model, yıl, fiyat, km bilgisi, konum ve ilan linki öneride. Düşük km, tek el, çok temiz. Galerici arkadaşlar için mükemmel bir fırsat.	t	59	İstanbul	Beşiktaş	listing-recommendations	\N	vehicle-listings	\N	{https://images.unsplash.com/photo-1617531653332-bd46c24f2068?w=1200}	https://www.sahibinden.com/ilan/456789	\N	\N	\N	\N	active	\N	\N	\N	\N	2026-01-10 21:55:44.992	2026-01-10 21:55:44.992	deniz-yilmaz	\N
9	Starbucks Reserve Galata - Özel Kahveler, Harika Manzara	Galata'daki Starbucks Reserve Roastery'yi öneriyorum. Çok güzel bir atmosfer, özel kahveler ve harika bir manzara. Kahve severler için mutlaka görülmesi gereken bir yer. Özellikle gün batımında çok güzel.	f	\N	İstanbul	Galata	places	\N	restaurants	\N	{https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=1200}	\N	\N	\N	\N	\N	active	\N	\N	\N	\N	2026-01-10 21:55:44.994	2026-01-10 21:55:44.994	goktug-ocal	\N
10	Beşiktaş Kupon Daire Önerisi	Beşiktaş'ta çok güzel bir daire ilanı gördüm. Oda sayısı, tam fiyat, adres, kat bilgisi, özellikler ve ilan linki öneride. Merkezi konum, yeni yapı, çok temiz ve fiyatı bölgeye göre çok uygun. Ev arayanlar için harika bir fırsat.	t	69	İstanbul	Beşiktaş	listing-recommendations	\N	real-estate-listings	\N	{https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200}	https://www.sahibinden.com/ilan/345678	\N	\N	\N	\N	active	\N	\N	\N	\N	2026-01-10 21:55:44.997	2026-01-10 21:55:44.997	ahmet-yilmaz	\N
11	H&M Kanyon Kupon İndirim Önerisi	Kanyon AVM'deki H&M mağazasında bu hafta sonu özel bir indirim fırsatı var! Hangi ürünlerde, tam indirim oranları ve nasıl ulaşacağınız detayları öneride. Sadece bu hafta sonu geçerli.	t	39	İstanbul	Levent	places	\N	stores	\N	{https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200}	\N	\N	\N	\N	\N	active	\N	\N	\N	\N	2026-01-10 21:55:44.999	2026-01-10 21:55:44.999	cem-ozdemir	\N
12	Zara İstiklal - Hafta İçi Daha Sakin, En Geniş Koleksiyon	Beyoğlu İstiklal Caddesi'ndeki Zara mağazasını öneriyorum. Çok geniş bir koleksiyon var ve mağaza çok düzenli. Özellikle hafta içi daha sakin oluyor, rahatça alışveriş yapabilirsiniz. Hafta sonu çok kalabalık oluyor.	f	\N	İstanbul	Beyoğlu	places	\N	stores	\N	{https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200}	\N	\N	\N	\N	\N	active	\N	\N	\N	\N	2026-01-10 21:55:45.001	2026-01-10 21:55:45.001	goktug-ocal	\N
\.


--
-- Data for Name: RecommendationRequest; Type: TABLE DATA; Schema: public; Owner: noname
--

COPY public."RecommendationRequest" (id, title, description, category, "categoryId", subcategory, "subcategoryId", city, district, budget, "isPublic", status, "createdAt", "updatedAt", "requesterId", "targetUserId") FROM stdin;
\.


--
-- Data for Name: RecommendationViewLog; Type: TABLE DATA; Schema: public; Owner: noname
--

COPY public."RecommendationViewLog" (id, "recommendationId", "userId", "sessionId", "ipAddress", "userAgent", "viewedAt") FROM stdin;
\.


--
-- Data for Name: Session; Type: TABLE DATA; Schema: public; Owner: noname
--

COPY public."Session" (id, "sessionToken", "userId", expires) FROM stdin;
\.


--
-- Data for Name: Subcategory; Type: TABLE DATA; Schema: public; Owner: noname
--

COPY public."Subcategory" (id, slug, name, "order", "isActive", "categoryId", "createdAt", "updatedAt") FROM stdin;
cmk8ugl320002qzvu23x4404w	electronics	Elektronik	1	t	cmk8ugl2w0000qzvubcvs37s2	2026-01-10 21:55:48.542	2026-01-10 21:55:48.542
cmk8ugl350004qzvur4aqwaqf	clothing	Giyim & Aksesuar	2	t	cmk8ugl2w0000qzvubcvs37s2	2026-01-10 21:55:48.546	2026-01-10 21:55:48.546
cmk8ugl370006qzvuk7cqwwta	home-living	Ev & Yaşam	3	t	cmk8ugl2w0000qzvubcvs37s2	2026-01-10 21:55:48.547	2026-01-10 21:55:48.547
cmk8ugl380008qzvuyhglxg6s	cosmetics	Kozmetik	4	t	cmk8ugl2w0000qzvubcvs37s2	2026-01-10 21:55:48.549	2026-01-10 21:55:48.549
cmk8ugl3a000aqzvue8spl9fl	sports	Spor & Outdoor	5	t	cmk8ugl2w0000qzvubcvs37s2	2026-01-10 21:55:48.55	2026-01-10 21:55:48.55
cmk8ugl3c000dqzvubkgqr92u	books	Kitaplar	1	t	cmk8ugl3b000bqzvudh8kyeqs	2026-01-10 21:55:48.552	2026-01-10 21:55:48.552
cmk8ugl3d000fqzvucw0f5qog	movies-shows	Film & Dizi	2	t	cmk8ugl3b000bqzvudh8kyeqs	2026-01-10 21:55:48.554	2026-01-10 21:55:48.554
cmk8ugl3e000hqzvuca3bu57p	music	Müzik	3	t	cmk8ugl3b000bqzvudh8kyeqs	2026-01-10 21:55:48.555	2026-01-10 21:55:48.555
cmk8ugl3f000jqzvus86c791n	podcast	Podcast	4	t	cmk8ugl3b000bqzvudh8kyeqs	2026-01-10 21:55:48.556	2026-01-10 21:55:48.556
cmk8ugl3h000mqzvu0ki3kht4	education	Eğitim	1	t	cmk8ugl3g000kqzvu5qamj034	2026-01-10 21:55:48.558	2026-01-10 21:55:48.558
cmk8ugl3i000oqzvu38lwjyfu	health-fitness	Sağlık & Fitness	2	t	cmk8ugl3g000kqzvu5qamj034	2026-01-10 21:55:48.559	2026-01-10 21:55:48.559
cmk8ugl3j000qqzvu0bjsa4lf	software-tech	Yazılım & Teknoloji	3	t	cmk8ugl3g000kqzvu5qamj034	2026-01-10 21:55:48.56	2026-01-10 21:55:48.56
cmk8ugl3k000sqzvu8jtatd4w	consulting	Danışmanlık	4	t	cmk8ugl3g000kqzvu5qamj034	2026-01-10 21:55:48.561	2026-01-10 21:55:48.561
cmk8ugl3l000uqzvuo8xitf9j	entertainment	Eğlence	5	t	cmk8ugl3g000kqzvu5qamj034	2026-01-10 21:55:48.562	2026-01-10 21:55:48.562
cmk8ugl3n000xqzvuhmj9qszm	restaurants	Restoran & Kafe	1	t	cmk8ugl3m000vqzvubff11r44	2026-01-10 21:55:48.563	2026-01-10 21:55:48.563
cmk8ugl3o000zqzvu5jpja75e	vacation	Tatil Yerleri	2	t	cmk8ugl3m000vqzvubff11r44	2026-01-10 21:55:48.564	2026-01-10 21:55:48.564
cmk8ugl3o0011qzvuq7ozmzl4	events	Etkinlikler	3	t	cmk8ugl3m000vqzvubff11r44	2026-01-10 21:55:48.565	2026-01-10 21:55:48.565
cmk8ugl3p0013qzvu23f05j5k	stores	Mağazalar	4	t	cmk8ugl3m000vqzvubff11r44	2026-01-10 21:55:48.566	2026-01-10 21:55:48.566
cmk8ugl3q0015qzvufj67ucva	hotels	Oteller	5	t	cmk8ugl3m000vqzvubff11r44	2026-01-10 21:55:48.567	2026-01-10 21:55:48.567
cmk8ugl3s0018qzvuq40jps9s	vehicle-listings	Araç İlanları	1	t	cmk8ugl3r0016qzvukw34nhwo	2026-01-10 21:55:48.569	2026-01-10 21:55:48.569
cmk8ugl3t001aqzvu46fofsqy	real-estate-listings	Emlak İlanları	2	t	cmk8ugl3r0016qzvukw34nhwo	2026-01-10 21:55:48.57	2026-01-10 21:55:48.57
cmk8ugl3v001cqzvuv75n15x9	job-listings	İş İlanları	3	t	cmk8ugl3r0016qzvukw34nhwo	2026-01-10 21:55:48.571	2026-01-10 21:55:48.571
cmk8ugl3w001eqzvuz34vv8y0	other-listings	Diğer İlanlar	4	t	cmk8ugl3r0016qzvukw34nhwo	2026-01-10 21:55:48.572	2026-01-10 21:55:48.572
\.


--
-- Data for Name: User; Type: TABLE DATA; Schema: public; Owner: noname
--

COPY public."User" (id, name, email, phone, password, "emailVerified", "phoneVerified", image, score, "isAdmin", "createdAt", "updatedAt") FROM stdin;
omer-yasir	Ömer Yasır Küçük	omer@example.com	\N	\N	\N	\N	https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400	4.6	f	2026-01-10 21:55:44.944	2026-01-10 21:55:44.944
ayse-demir	Ayşe Demir	ayse@example.com	\N	\N	\N	\N	https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400	4.8	f	2026-01-10 21:55:44.951	2026-01-10 21:55:44.951
mehmet-kaya	Mehmet Kaya	mehmet@example.com	\N	\N	\N	\N	https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400	4.5	f	2026-01-10 21:55:44.953	2026-01-10 21:55:44.953
zeynep-oz	Zeynep Öz	zeynep@example.com	\N	\N	\N	\N	https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400	5	f	2026-01-10 21:55:44.955	2026-01-10 21:55:44.955
can-yildiz	Can Yıldız	can@example.com	\N	\N	\N	\N	https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=400	4.2	f	2026-01-10 21:55:44.956	2026-01-10 21:55:44.956
elif-sahin	Elif Şahin	elif@example.com	\N	\N	\N	\N	https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400	4.9	f	2026-01-10 21:55:44.958	2026-01-10 21:55:44.958
burak-arslan	Burak Arslan	burak@example.com	\N	\N	\N	\N	https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400	4.7	f	2026-01-10 21:55:44.96	2026-01-10 21:55:44.96
deniz-yilmaz	Deniz Yılmaz	deniz@example.com	\N	\N	\N	\N	https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400	4.4	f	2026-01-10 21:55:44.962	2026-01-10 21:55:44.962
goktug-ocal	Göktuğ Öcal	goktug@example.com	\N	\N	\N	\N	https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400	4.9	f	2026-01-10 21:55:44.965	2026-01-10 21:55:44.965
ahmet-yilmaz	Ahmet Yılmaz	ahmet@example.com	\N	\N	\N	\N	https://images.unsplash.com/photo-1507591064344-4c6ce005b128?w=400	4.3	f	2026-01-10 21:55:44.966	2026-01-10 21:55:44.966
cem-ozdemir	Cem Özdemir	cem@example.com	\N	\N	\N	\N	https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400	4.1	f	2026-01-10 21:55:44.968	2026-01-10 21:55:44.968
\.


--
-- Data for Name: VerificationCode; Type: TABLE DATA; Schema: public; Owner: noname
--

COPY public."VerificationCode" (id, type, value, code, "expiresAt", "createdAt", verified) FROM stdin;
\.


--
-- Data for Name: VerificationToken; Type: TABLE DATA; Schema: public; Owner: noname
--

COPY public."VerificationToken" (identifier, token, expires) FROM stdin;
\.


--
-- Data for Name: ViewHistory; Type: TABLE DATA; Schema: public; Owner: noname
--

COPY public."ViewHistory" (id, "userId", "recommendationId", "viewedAt") FROM stdin;
\.


--
-- Data for Name: VisitorLog; Type: TABLE DATA; Schema: public; Owner: noname
--

COPY public."VisitorLog" (id, "userId", "sessionId", "ipAddress", "userAgent", referer, page, "visitedAt") FROM stdin;
\.


--
-- Data for Name: _prisma_migrations; Type: TABLE DATA; Schema: public; Owner: noname
--

COPY public._prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) FROM stdin;
49e2e0e7-02f6-4085-b176-15d15fdce755	677dff90ee3048935b222413eff5ca6edd5b91cd369a128315f31cac0246b37c	2026-01-10 21:55:44.159005+00	20260110215544_add_categories_and_admin_fields	\N	\N	2026-01-10 21:55:44.093649+00	1
\.


--
-- Name: Account Account_pkey; Type: CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."Account"
    ADD CONSTRAINT "Account_pkey" PRIMARY KEY (id);


--
-- Name: Category Category_pkey; Type: CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."Category"
    ADD CONSTRAINT "Category_pkey" PRIMARY KEY (id);


--
-- Name: CookieConsent CookieConsent_pkey; Type: CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."CookieConsent"
    ADD CONSTRAINT "CookieConsent_pkey" PRIMARY KEY (id);


--
-- Name: ErrorLog ErrorLog_pkey; Type: CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."ErrorLog"
    ADD CONSTRAINT "ErrorLog_pkey" PRIMARY KEY (id);


--
-- Name: Favorite Favorite_pkey; Type: CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."Favorite"
    ADD CONSTRAINT "Favorite_pkey" PRIMARY KEY (id);


--
-- Name: NotificationSettings NotificationSettings_pkey; Type: CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."NotificationSettings"
    ADD CONSTRAINT "NotificationSettings_pkey" PRIMARY KEY (id);


--
-- Name: PageViewLog PageViewLog_pkey; Type: CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."PageViewLog"
    ADD CONSTRAINT "PageViewLog_pkey" PRIMARY KEY (id);


--
-- Name: Purchase Purchase_pkey; Type: CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."Purchase"
    ADD CONSTRAINT "Purchase_pkey" PRIMARY KEY (id);


--
-- Name: RecommendationRequest RecommendationRequest_pkey; Type: CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."RecommendationRequest"
    ADD CONSTRAINT "RecommendationRequest_pkey" PRIMARY KEY (id);


--
-- Name: RecommendationViewLog RecommendationViewLog_pkey; Type: CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."RecommendationViewLog"
    ADD CONSTRAINT "RecommendationViewLog_pkey" PRIMARY KEY (id);


--
-- Name: Recommendation Recommendation_pkey; Type: CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."Recommendation"
    ADD CONSTRAINT "Recommendation_pkey" PRIMARY KEY (id);


--
-- Name: Session Session_pkey; Type: CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."Session"
    ADD CONSTRAINT "Session_pkey" PRIMARY KEY (id);


--
-- Name: Subcategory Subcategory_pkey; Type: CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."Subcategory"
    ADD CONSTRAINT "Subcategory_pkey" PRIMARY KEY (id);


--
-- Name: User User_pkey; Type: CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."User"
    ADD CONSTRAINT "User_pkey" PRIMARY KEY (id);


--
-- Name: VerificationCode VerificationCode_pkey; Type: CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."VerificationCode"
    ADD CONSTRAINT "VerificationCode_pkey" PRIMARY KEY (id);


--
-- Name: ViewHistory ViewHistory_pkey; Type: CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."ViewHistory"
    ADD CONSTRAINT "ViewHistory_pkey" PRIMARY KEY (id);


--
-- Name: VisitorLog VisitorLog_pkey; Type: CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."VisitorLog"
    ADD CONSTRAINT "VisitorLog_pkey" PRIMARY KEY (id);


--
-- Name: _prisma_migrations _prisma_migrations_pkey; Type: CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public._prisma_migrations
    ADD CONSTRAINT _prisma_migrations_pkey PRIMARY KEY (id);


--
-- Name: Account_provider_providerAccountId_key; Type: INDEX; Schema: public; Owner: noname
--

CREATE UNIQUE INDEX "Account_provider_providerAccountId_key" ON public."Account" USING btree (provider, "providerAccountId");


--
-- Name: Category_slug_key; Type: INDEX; Schema: public; Owner: noname
--

CREATE UNIQUE INDEX "Category_slug_key" ON public."Category" USING btree (slug);


--
-- Name: CookieConsent_userId_key; Type: INDEX; Schema: public; Owner: noname
--

CREATE UNIQUE INDEX "CookieConsent_userId_key" ON public."CookieConsent" USING btree ("userId");


--
-- Name: ErrorLog_createdAt_idx; Type: INDEX; Schema: public; Owner: noname
--

CREATE INDEX "ErrorLog_createdAt_idx" ON public."ErrorLog" USING btree ("createdAt");


--
-- Name: ErrorLog_level_idx; Type: INDEX; Schema: public; Owner: noname
--

CREATE INDEX "ErrorLog_level_idx" ON public."ErrorLog" USING btree (level);


--
-- Name: ErrorLog_userId_idx; Type: INDEX; Schema: public; Owner: noname
--

CREATE INDEX "ErrorLog_userId_idx" ON public."ErrorLog" USING btree ("userId");


--
-- Name: Favorite_userId_recommendationId_key; Type: INDEX; Schema: public; Owner: noname
--

CREATE UNIQUE INDEX "Favorite_userId_recommendationId_key" ON public."Favorite" USING btree ("userId", "recommendationId");


--
-- Name: NotificationSettings_userId_key; Type: INDEX; Schema: public; Owner: noname
--

CREATE UNIQUE INDEX "NotificationSettings_userId_key" ON public."NotificationSettings" USING btree ("userId");


--
-- Name: PageViewLog_page_idx; Type: INDEX; Schema: public; Owner: noname
--

CREATE INDEX "PageViewLog_page_idx" ON public."PageViewLog" USING btree (page);


--
-- Name: PageViewLog_sessionId_idx; Type: INDEX; Schema: public; Owner: noname
--

CREATE INDEX "PageViewLog_sessionId_idx" ON public."PageViewLog" USING btree ("sessionId");


--
-- Name: PageViewLog_userId_idx; Type: INDEX; Schema: public; Owner: noname
--

CREATE INDEX "PageViewLog_userId_idx" ON public."PageViewLog" USING btree ("userId");


--
-- Name: PageViewLog_viewedAt_idx; Type: INDEX; Schema: public; Owner: noname
--

CREATE INDEX "PageViewLog_viewedAt_idx" ON public."PageViewLog" USING btree ("viewedAt");


--
-- Name: Purchase_userId_recommendationId_key; Type: INDEX; Schema: public; Owner: noname
--

CREATE UNIQUE INDEX "Purchase_userId_recommendationId_key" ON public."Purchase" USING btree ("userId", "recommendationId");


--
-- Name: RecommendationViewLog_recommendationId_idx; Type: INDEX; Schema: public; Owner: noname
--

CREATE INDEX "RecommendationViewLog_recommendationId_idx" ON public."RecommendationViewLog" USING btree ("recommendationId");


--
-- Name: RecommendationViewLog_sessionId_idx; Type: INDEX; Schema: public; Owner: noname
--

CREATE INDEX "RecommendationViewLog_sessionId_idx" ON public."RecommendationViewLog" USING btree ("sessionId");


--
-- Name: RecommendationViewLog_userId_idx; Type: INDEX; Schema: public; Owner: noname
--

CREATE INDEX "RecommendationViewLog_userId_idx" ON public."RecommendationViewLog" USING btree ("userId");


--
-- Name: RecommendationViewLog_viewedAt_idx; Type: INDEX; Schema: public; Owner: noname
--

CREATE INDEX "RecommendationViewLog_viewedAt_idx" ON public."RecommendationViewLog" USING btree ("viewedAt");


--
-- Name: Session_sessionToken_key; Type: INDEX; Schema: public; Owner: noname
--

CREATE UNIQUE INDEX "Session_sessionToken_key" ON public."Session" USING btree ("sessionToken");


--
-- Name: Subcategory_categoryId_slug_key; Type: INDEX; Schema: public; Owner: noname
--

CREATE UNIQUE INDEX "Subcategory_categoryId_slug_key" ON public."Subcategory" USING btree ("categoryId", slug);


--
-- Name: User_email_key; Type: INDEX; Schema: public; Owner: noname
--

CREATE UNIQUE INDEX "User_email_key" ON public."User" USING btree (email);


--
-- Name: VerificationCode_code_idx; Type: INDEX; Schema: public; Owner: noname
--

CREATE INDEX "VerificationCode_code_idx" ON public."VerificationCode" USING btree (code);


--
-- Name: VerificationCode_type_value_idx; Type: INDEX; Schema: public; Owner: noname
--

CREATE INDEX "VerificationCode_type_value_idx" ON public."VerificationCode" USING btree (type, value);


--
-- Name: VerificationToken_identifier_token_key; Type: INDEX; Schema: public; Owner: noname
--

CREATE UNIQUE INDEX "VerificationToken_identifier_token_key" ON public."VerificationToken" USING btree (identifier, token);


--
-- Name: VerificationToken_token_key; Type: INDEX; Schema: public; Owner: noname
--

CREATE UNIQUE INDEX "VerificationToken_token_key" ON public."VerificationToken" USING btree (token);


--
-- Name: ViewHistory_userId_recommendationId_key; Type: INDEX; Schema: public; Owner: noname
--

CREATE UNIQUE INDEX "ViewHistory_userId_recommendationId_key" ON public."ViewHistory" USING btree ("userId", "recommendationId");


--
-- Name: VisitorLog_page_idx; Type: INDEX; Schema: public; Owner: noname
--

CREATE INDEX "VisitorLog_page_idx" ON public."VisitorLog" USING btree (page);


--
-- Name: VisitorLog_sessionId_idx; Type: INDEX; Schema: public; Owner: noname
--

CREATE INDEX "VisitorLog_sessionId_idx" ON public."VisitorLog" USING btree ("sessionId");


--
-- Name: VisitorLog_userId_idx; Type: INDEX; Schema: public; Owner: noname
--

CREATE INDEX "VisitorLog_userId_idx" ON public."VisitorLog" USING btree ("userId");


--
-- Name: VisitorLog_visitedAt_idx; Type: INDEX; Schema: public; Owner: noname
--

CREATE INDEX "VisitorLog_visitedAt_idx" ON public."VisitorLog" USING btree ("visitedAt");


--
-- Name: Account Account_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."Account"
    ADD CONSTRAINT "Account_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: CookieConsent CookieConsent_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."CookieConsent"
    ADD CONSTRAINT "CookieConsent_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Favorite Favorite_recommendationId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."Favorite"
    ADD CONSTRAINT "Favorite_recommendationId_fkey" FOREIGN KEY ("recommendationId") REFERENCES public."Recommendation"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Favorite Favorite_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."Favorite"
    ADD CONSTRAINT "Favorite_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: NotificationSettings NotificationSettings_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."NotificationSettings"
    ADD CONSTRAINT "NotificationSettings_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: PageViewLog PageViewLog_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."PageViewLog"
    ADD CONSTRAINT "PageViewLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Purchase Purchase_recommendationId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."Purchase"
    ADD CONSTRAINT "Purchase_recommendationId_fkey" FOREIGN KEY ("recommendationId") REFERENCES public."Recommendation"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Purchase Purchase_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."Purchase"
    ADD CONSTRAINT "Purchase_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: RecommendationRequest RecommendationRequest_categoryId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."RecommendationRequest"
    ADD CONSTRAINT "RecommendationRequest_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES public."Category"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: RecommendationRequest RecommendationRequest_requesterId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."RecommendationRequest"
    ADD CONSTRAINT "RecommendationRequest_requesterId_fkey" FOREIGN KEY ("requesterId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: RecommendationRequest RecommendationRequest_subcategoryId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."RecommendationRequest"
    ADD CONSTRAINT "RecommendationRequest_subcategoryId_fkey" FOREIGN KEY ("subcategoryId") REFERENCES public."Subcategory"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: RecommendationRequest RecommendationRequest_targetUserId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."RecommendationRequest"
    ADD CONSTRAINT "RecommendationRequest_targetUserId_fkey" FOREIGN KEY ("targetUserId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: RecommendationViewLog RecommendationViewLog_recommendationId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."RecommendationViewLog"
    ADD CONSTRAINT "RecommendationViewLog_recommendationId_fkey" FOREIGN KEY ("recommendationId") REFERENCES public."Recommendation"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: RecommendationViewLog RecommendationViewLog_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."RecommendationViewLog"
    ADD CONSTRAINT "RecommendationViewLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Recommendation Recommendation_categoryId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."Recommendation"
    ADD CONSTRAINT "Recommendation_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES public."Category"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Recommendation Recommendation_requestId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."Recommendation"
    ADD CONSTRAINT "Recommendation_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES public."RecommendationRequest"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Recommendation Recommendation_subcategoryId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."Recommendation"
    ADD CONSTRAINT "Recommendation_subcategoryId_fkey" FOREIGN KEY ("subcategoryId") REFERENCES public."Subcategory"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: Recommendation Recommendation_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."Recommendation"
    ADD CONSTRAINT "Recommendation_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Session Session_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."Session"
    ADD CONSTRAINT "Session_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: Subcategory Subcategory_categoryId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."Subcategory"
    ADD CONSTRAINT "Subcategory_categoryId_fkey" FOREIGN KEY ("categoryId") REFERENCES public."Category"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: ViewHistory ViewHistory_recommendationId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."ViewHistory"
    ADD CONSTRAINT "ViewHistory_recommendationId_fkey" FOREIGN KEY ("recommendationId") REFERENCES public."Recommendation"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: ViewHistory ViewHistory_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."ViewHistory"
    ADD CONSTRAINT "ViewHistory_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE CASCADE;


--
-- Name: VisitorLog VisitorLog_userId_fkey; Type: FK CONSTRAINT; Schema: public; Owner: noname
--

ALTER TABLE ONLY public."VisitorLog"
    ADD CONSTRAINT "VisitorLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES public."User"(id) ON UPDATE CASCADE ON DELETE SET NULL;


--
-- Name: SCHEMA public; Type: ACL; Schema: -; Owner: noname
--

REVOKE USAGE ON SCHEMA public FROM PUBLIC;


--
-- PostgreSQL database dump complete
--

\unrestrict mcDoc3fDKCA2JcYcLLcVeN4BPTM6tmKk87dhL7EiHePDWfgbAHjl0t9zmJaLwSR

