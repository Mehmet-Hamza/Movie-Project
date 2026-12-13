// All UI text lives here, one block per language.
// Safe to import from both server and client components.

export const LOCALES = ["tr", "en"]
export const DEFAULT_LOCALE = "tr"
export const LOCALE_COOKIE = "lang"

// Browser only. Kept for a year; the server reads it on the next render.
export function setLocaleCookie(code) {
    document.cookie = `${LOCALE_COOKIE}=${normalizeLocale(code)}; path=/; max-age=31536000; SameSite=Lax`
}

// `label` is what the navbar language button shows next to the flag
export const LANGUAGES = {
    tr: { label: "TR", name: "Türkçe", htmlLang: "tr", ogLocale: "tr_TR", dateLocale: "tr-TR" },
    en: { label: "EN", name: "English", htmlLang: "en", ogLocale: "en_GB", dateLocale: "en-GB" },
}

/** @returns {"tr" | "en"} */
export function normalizeLocale(value) {
    return LOCALES.includes(value) ? value : DEFAULT_LOCALE
}

// Backend sends both versions, e.g. genre.name / genre.nameTr, movie.overview / movie.overviewTr
export const genreName = (genre, lang) => (lang === "en" ? genre.name : genre.nameTr) || genre.name
export const genreList = (genres = [], lang) => genres.map((g) => genreName(g, lang)).join(", ")
export const movieOverview = (movie, lang) =>
    (lang === "en" ? movie.overview : movie.overviewTr) || movie.overview || ""

export const formatDate = (value, lang) =>
    new Date(value).toLocaleDateString(LANGUAGES[lang].dateLocale)

export const formatTime = (value, lang) =>
    new Date(value).toLocaleTimeString(LANGUAGES[lang].dateLocale, { hour: "2-digit", minute: "2-digit" })

const tr = {
    meta: {
        defaultTitle: "Film Listesi, Puanlar ve Yorumlar",
        description: "Filmleri keşfet, puanla, yorum yap ve izleme listeni oluştur. Türlere, yıla ve puana göre film ara.",
        keywords: ["film", "film listesi", "film önerileri", "film puanları", "film yorumları", "izleme listesi"],
        movieListTitle: "Film Listesi - Türe, Yıla ve Puana Göre Filmler",
        movieListDescription: "Tüm filmleri türe, yıla ve puana göre filtrele, sırala ve ara. Aksiyon, dram, komedi, bilim kurgu ve daha fazlası.",
        movieNotFound: "Film bulunamadı",
    },
    nav: {
        movies: "Film Listesi",
        watchlist: "İzleme Listem",
        profile: "Profil",
        login: "Giriş Yap",
        language: "Dil seçimi",
    },
    common: {
        loading: "Yükleniyor...",
        serverDown: "Sunucuya ulaşılamadı. Biraz sonra tekrar dene.",
        failed: "İşlem başarısız oldu.",
        poster: (title) => `${title} afişi`,
        save: "Kaydet",
        cancel: "İptal",
        close: "Kapat",
    },
    home: {
        featured: "Öne Çıkan Filmler",
        goToSlide: (title) => `${title} filmine geç`,
        popular: "Popüler Filmler",
        latest: "Yeni Çıkanlar",
        topRated: "En Yüksek Puanlı",
        genres: "Film Türleri",
        genreCover: (name) => `${name} filmleri`,
        showMore: "Daha Fazla Göster",
        showLess: "Daha Az Göster",
        totalMovies: "Toplam Film",
        totalUsers: "Toplam Kullanıcı",
        totalComments: "Toplam Yorum",
    },
    list: {
        title: "Film Listesi",
        search: "Film Ara",
        filterBy: "Filtreleme Ölçütü",
        sort: {
            default: "Sırala",
            ratingDesc: "Azalan Puan",
            ratingAsc: "Artan Puan",
            yearDesc: "Azalan Yıl",
            yearAsc: "Artan Yıl",
            popularityDesc: "Azalan Popülerlik",
            popularityAsc: "Artan Popülerlik",
            title: "Alfabetik",
        },
        year: "Yıl",
        rating: "Puan",
        min: "En Az",
        max: "En Fazla",
        empty: "Film Bulunamadı",
    },
    movie: {
        year: "Yıl",
        director: "Yönetmen",
        runtime: "Film Süresi",
        genre: "Tür",
        breadcrumb: "Filmler",
        scoreDistribution: "Puan Dağılımı",
        average: "Ortalama Puan",
        votes: "Oy Sayısı",
        similar: "Benzer Filmler",
        like: "Beğen",
        favorite: "Favorilere ekle",
        addToWatchlist: "İzleme Listesine Ekle",
        removeFromWatchlist: "İzleme Listesinden Çıkar",
        rateTitle: "Filme 10 Üzerinden Puan Ver",
        rateStar: (n) => `${n} puan ver`,
        comments: "Yorumlar",
        spoiler: "Spoiler İçerir",
        showAnyway: "Yine de göster",
        reply: "Cevapla",
        send: "Gönder",
        delete: "Sil",
        edit: "Düzenle",
        writeComment: "Bir yorum yaz...",
        editComment: "Yorumu Düzenle",
        deleteConfirm: "Bu yorumu silmek istediğine emin misin?",
        deleteKeep: "Vazgeç",
        avatar: (name) => `${name} profil fotoğrafı`,
        hours: "sa",
        minutes: "dk",
    },
    auth: {
        username: "Kullanıcı adı",
        password: "Şifre",
        email: "E-posta",
        fullName: "Ad Soyad",
        login: "Giriş Yap",
        noAccount: "Hesabın yok mu?",
        register: "Kayıt Ol",
        emptyLogin: "Kullanıcı adı ve şifre boş bırakılamaz.",
        wrongLogin: "Kullanıcı adı veya şifre hatalı.",
        fillAll: "Bütün alanları doldurman gerekiyor.",
        badEmail: "Geçersiz e-posta. Gmail, Hotmail veya iCloud kullan.",
        shortPassword: "Şifre en az 8 karakter olmalı.",
        registerFailed: "Kayıt başarısız. Bilgileri kontrol et.",
        registerSuccess: "Hesabın oluşturuldu! Giriş sayfasına yönlendiriliyorsun...",
        language: "Site dili",
    },
    profile: {
        title: "Profilim",
        bio: "Biyografi",
        favorites: "Favori Filmler",
        likes: "Beğenilen Filmler",
        ratings: "Puanladıklarım",
        watchlist: "İzleme Listemdeki Filmler",
        comments: "Yorumlar",
        lastLogin: "Son Giriş",
        createdAt: "Hesap Oluşturma",
        recommendations: "Senin İçin Öneriler",
        signOut: "Çıkış Yap",
        edit: "Profili Düzenle",
        fillOne: "Değiştirmek için en az bir alanı doldur.",
        saveFailed: "Bilgiler kaydedilemedi.",
        saved: "Bilgiler başarıyla değiştirildi!",
        avatar: "Profil fotoğrafı",
        changePhoto: "Fotoğrafı değiştir",
        removePhoto: "Fotoğrafı kaldır",
        photoSaving: "Yükleniyor...",
        photoSaved: "Profil fotoğrafın güncellendi!",
        photoRemoved: "Profil fotoğrafın kaldırıldı.",
        photoInvalid: "Bu dosya açılamadı. JPG, PNG veya WEBP bir fotoğraf seç.",
        photoTooBig: "Fotoğraf çok büyük, en fazla 15 MB olabilir.",
    },
    watchlist: {
        title: "İzleme Listem",
        empty: "İzleme listen henüz boş. Film sayfalarındaki \"İzleme Listesine Ekle\" butonuyla film ekleyebilirsin.",
    },
    notFound: {
        title: "Aradığın sayfa bulunamadı",
        text: "Bu film ya da sayfa kaldırılmış veya adres yanlış yazılmış olabilir.",
        toList: "Film Listesine Git",
        home: "Ana Sayfa",
    },
    error: {
        title: "Bir şeyler ters gitti",
        text: "Sayfa yüklenemedi. Lütfen tekrar dene.",
        retry: "Tekrar Dene",
    },
    welcome: {
        greeting: "Hoş geldiniz",
        subtitle: (name) => `Seni aramızda görmek güzel, ${name}.`,
        skip: "Geçmek için dokun",
    },
    tour: {
        next: "İleri",
        back: "Geri",
        skip: "Turu atla",
        done: "Anladım",
        step: (n, total) => `${n} / ${total}`,
        home: [
            { title: "Öne çıkan filmler", text: "Haftanın öne çıkan filmleri burada fragmanlarıyla dönüyor. Afişe tıklarsan filmin sayfasına gidersin." },
            { title: "Film değiştir", text: "Bu noktalarla öne çıkan filmler arasında istediğin zaman geçiş yapabilirsin." },
            { title: "Hızlı listeler", text: "Popüler, yeni çıkan ve en yüksek puanlı filmler. Yana kaydırarak hepsine bakabilirsin." },
            { title: "Türler", text: "Bir türe tıklayınca film listesi o türe göre filtrelenmiş olarak açılır." },
            { title: "Menü", text: "Tüm filmler, izleme listen ve profilin hep buradan bir tık uzakta." },
            { title: "Dil", text: "Siteyi istediğin an Türkçe ya da İngilizce kullanabilirsin." },
        ],
        movies: [
            { title: "Arama", text: "Film adını yazmaya başla, sonuçlar sen yazarken gelir." },
            { title: "Tür filtresi", text: "Birden fazla tür seçebilirsin. Seçtiğin türlerden herhangi birine uyan filmler listelenir." },
            { title: "Sıralama", text: "Filmleri puana, yıla, popülerliğe ya da alfabeye göre sırala." },
            { title: "Yıl ve puan", text: "Bir aralık gir, mesela 2000 ile 2010 arası ya da 8 puan üstü." },
            { title: "Film kartı", text: "Detayları, yorumları ve benzer filmleri görmek için bir karta tıkla." },
        ],
        movie: [
            { title: "Beğen ve favorile", text: "Kalp beğenir, yıldız favorilerine ekler. İkisi de profilindeki sayılara yansır." },
            { title: "İzleme listesi", text: "Sonra izlemek istediğin filmleri buraya ekle, menüdeki İzleme Listem'den hepsine ulaşırsın." },
            { title: "Puan ver", text: "Filme 1 ile 10 arasında puan ver. Önerilerin de buna göre şekillenir." },
            { title: "Puan dağılımı", text: "Diğer izleyicilerin bu filme kaç puan verdiğini buradan görebilirsin." },
            { title: "Yorumlar", text: "Düşüncelerini yaz, başkalarının yorumlarını beğen ya da cevapla." },
        ],
        watchlist: [
            { title: "İzleme listen", text: "Film sayfalarında \"İzleme Listesine Ekle\" dediğin her film burada toplanır." },
        ],
        profile: [
            { title: "Profil fotoğrafı", text: "Fotoğrafa tıklayıp bilgisayarından ya da galerinden kendi fotoğrafını seçebilirsin." },
            { title: "İstatistiklerin", text: "Beğendiğin, favorilediğin ve puanladığın filmlerin sayısı burada." },
            { title: "Sana özel öneriler", text: "Sevdiğin türlere göre henüz izlemediğin filmler önerilir." },
            { title: "Profilini düzenle", text: "Adını ve biyografini buradan değiştirebilirsin." },
        ],
    },
}

const en = {
    meta: {
        defaultTitle: "Movies, Ratings and Reviews",
        description: "Discover films, rate them, leave reviews and build your watchlist. Browse by genre, year and rating.",
        keywords: ["movies", "movie list", "movie recommendations", "movie ratings", "movie reviews", "watchlist"],
        movieListTitle: "All Movies - Browse by Genre, Year and Rating",
        movieListDescription: "Filter, sort and search every film by genre, year and rating. Action, drama, comedy, sci-fi and more.",
        movieNotFound: "Movie not found",
    },
    nav: {
        movies: "Movies",
        watchlist: "My Watchlist",
        profile: "Profile",
        login: "Log In",
        language: "Choose language",
    },
    common: {
        loading: "Loading...",
        serverDown: "Can't reach the server. Please try again in a moment.",
        failed: "Something went wrong.",
        poster: (title) => `${title} poster`,
        save: "Save",
        cancel: "Cancel",
        close: "Close",
    },
    home: {
        featured: "Featured Films",
        goToSlide: (title) => `Go to ${title}`,
        popular: "Popular",
        latest: "New Releases",
        topRated: "Top Rated",
        genres: "Genres",
        genreCover: (name) => `${name} films`,
        showMore: "Show More",
        showLess: "Show Less",
        totalMovies: "Movies",
        totalUsers: "Members",
        totalComments: "Reviews",
    },
    list: {
        title: "All Movies",
        search: "Search movies",
        filterBy: "Filter By",
        sort: {
            default: "Sort",
            ratingDesc: "Rating: high to low",
            ratingAsc: "Rating: low to high",
            yearDesc: "Newest first",
            yearAsc: "Oldest first",
            popularityDesc: "Most popular",
            popularityAsc: "Least popular",
            title: "A to Z",
        },
        year: "Year",
        rating: "Rating",
        min: "Min",
        max: "Max",
        empty: "No films found",
    },
    movie: {
        year: "Year",
        director: "Director",
        runtime: "Runtime",
        genre: "Genre",
        breadcrumb: "Movies",
        scoreDistribution: "Rating Breakdown",
        average: "Average Rating",
        votes: "Votes",
        similar: "More Like This",
        like: "Like",
        favorite: "Add to favorites",
        addToWatchlist: "Add to Watchlist",
        removeFromWatchlist: "Remove from Watchlist",
        rateTitle: "Rate this film out of 10",
        rateStar: (n) => `Rate ${n}`,
        comments: "Reviews",
        spoiler: "Contains spoilers",
        showAnyway: "Show anyway",
        reply: "Reply",
        send: "Send",
        delete: "Delete",
        edit: "Edit",
        writeComment: "Write a review...",
        editComment: "Edit review",
        deleteConfirm: "Delete this review?",
        deleteKeep: "Keep it",
        avatar: (name) => `${name}'s profile photo`,
        hours: "h",
        minutes: "min",
    },
    auth: {
        username: "Username",
        password: "Password",
        email: "Email",
        fullName: "Full name",
        login: "Log In",
        noAccount: "Don't have an account?",
        register: "Sign Up",
        emptyLogin: "Please enter your username and password.",
        wrongLogin: "Wrong username or password.",
        fillAll: "Please fill in every field.",
        badEmail: "Invalid email. Please use Gmail, Hotmail or iCloud.",
        shortPassword: "Password must be at least 8 characters.",
        registerFailed: "Sign up failed. Please check your details.",
        registerSuccess: "Account created! Taking you to the login page...",
        language: "Site language",
    },
    profile: {
        title: "My Profile",
        bio: "Bio",
        favorites: "Favorites",
        likes: "Liked",
        ratings: "Rated",
        watchlist: "On Watchlist",
        comments: "Reviews",
        lastLogin: "Last login",
        createdAt: "Member since",
        recommendations: "Recommended for You",
        signOut: "Sign Out",
        edit: "Edit Profile",
        fillOne: "Fill in at least one field to update.",
        saveFailed: "Couldn't save your changes.",
        saved: "Profile updated!",
        avatar: "Profile photo",
        changePhoto: "Change photo",
        removePhoto: "Remove photo",
        photoSaving: "Uploading...",
        photoSaved: "Profile photo updated!",
        photoRemoved: "Profile photo removed.",
        photoInvalid: "Couldn't open that file. Pick a JPG, PNG or WEBP photo.",
        photoTooBig: "That photo is too large, the limit is 15 MB.",
    },
    watchlist: {
        title: "My Watchlist",
        empty: "Your watchlist is empty. Use the \"Add to Watchlist\" button on any movie page to save it here.",
    },
    notFound: {
        title: "Page not found",
        text: "This film or page may have been removed, or the address might be wrong.",
        toList: "Browse Movies",
        home: "Home",
    },
    error: {
        title: "Something went wrong",
        text: "The page couldn't be loaded. Please try again.",
        retry: "Try Again",
    },
    welcome: {
        greeting: "Welcome",
        subtitle: (name) => `Good to have you here, ${name}.`,
        skip: "Tap to continue",
    },
    tour: {
        next: "Next",
        back: "Back",
        skip: "Skip tour",
        done: "Got it",
        step: (n, total) => `${n} of ${total}`,
        home: [
            { title: "Featured films", text: "This week's picks play here with their trailers. Click the poster to open the movie." },
            { title: "Switch films", text: "Use these dots to jump between the featured films." },
            { title: "Quick lists", text: "Popular, new and top rated films. Scroll sideways to see them all." },
            { title: "Genres", text: "Pick a genre and the movie list opens already filtered." },
            { title: "Menu", text: "All movies, your watchlist and your profile are always one click away." },
            { title: "Language", text: "Switch between Turkish and English whenever you like." },
        ],
        movies: [
            { title: "Search", text: "Start typing a title, results show up as you type." },
            { title: "Genre filter", text: "Pick as many genres as you want. Films matching any of them are listed." },
            { title: "Sorting", text: "Sort by rating, year, popularity or title." },
            { title: "Year and rating", text: "Set a range, like 2000 to 2010 or rated above 8." },
            { title: "Movie card", text: "Click a card for details, reviews and similar films." },
        ],
        movie: [
            { title: "Like and favorite", text: "The heart likes a film, the star adds it to your favorites. Both show up on your profile." },
            { title: "Watchlist", text: "Save films for later. You'll find them under My Watchlist in the menu." },
            { title: "Rate it", text: "Give the film a score from 1 to 10. Your recommendations learn from it." },
            { title: "Rating breakdown", text: "See how everyone else rated this film." },
            { title: "Reviews", text: "Share what you thought, like or reply to other reviews." },
        ],
        watchlist: [
            { title: "Your watchlist", text: "Every film you add with \"Add to Watchlist\" ends up here." },
        ],
        profile: [
            { title: "Profile photo", text: "Click your photo to pick one from your computer or gallery." },
            { title: "Your stats", text: "How many films you've liked, favorited and rated." },
            { title: "Picked for you", text: "Films you haven't seen yet, based on the genres you like." },
            { title: "Edit profile", text: "Change your name and bio here." },
        ],
    },
}

export const dictionaries = { tr, en }

export function getDictionary(lang) {
    return dictionaries[normalizeLocale(lang)]
}

// 125 -> "2 h 5 min" / "2 sa 5 dk"
export function formatRuntime(minutes, lang) {
    const value = Number(minutes)
    if (!value) return "-"
    const { hours, minutes: min } = getDictionary(lang).movie
    const h = Math.floor(value / 60)
    const m = value % 60
    return h ? `${h} ${hours} ${m} ${min}` : `${m} ${min}`
}
