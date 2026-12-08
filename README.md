<div align="center">

# 🚗 Gdzie zaparkowałem?

**Zapisz miejsce parkowania jednym dotknięciem, wróć do auta bez szukania i nie przegap końca opłaconego postoju.**

![Ionic](https://img.shields.io/badge/Ionic-9-3880FF?logo=ionic&logoColor=white)
![Capacitor](https://img.shields.io/badge/Capacitor-9-119EFF?logo=capacitor&logoColor=white)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Android](https://img.shields.io/badge/Android-8%2B-3DDC84?logo=android&logoColor=white)
![Status](https://img.shields.io/badge/status-w%20trakcie-orange)

Projekt zaliczeniowy z przedmiotu **Hybrydowe aplikacje mobilne**.

</div>

---

## 📋 Spis treści

- [O projekcie](#-o-projekcie)
- [Funkcje](#-funkcje)
- [Technologia](#-technologia)
- [Uruchomienie](#-uruchomienie)
- [Struktura projektu](#-struktura-projektu)
- [Mapowanie wymagań](#-mapowanie-wymagań)
- [Zrzuty ekranu](#-zrzuty-ekranu)
- [Napotkane problemy](#-napotkane-problemy)
- [Postęp prac](#-postęp-prac)

---

## 💡 O projekcie

**Do czego służy?** Aplikacja zapamiętuje, gdzie zostawiłeś samochód. Jednym przyciskiem zapisujesz pozycję GPS,
możesz dodać zdjęcie (np. numer słupka albo piętro w parkingu podziemnym) i krótką notatkę. Jeśli parking jest płatny,
podajesz opłacony czas, a aplikacja przypomni Ci powiadomieniem, zanim się skończy. Gdy wracasz, otwierasz nawigację
prosto do auta.

**Dla kogo?** Dla kierowców w dużych miastach, na osiedlach i w centrach handlowych: dla każdego, kto choć raz krążył
po parkingu z pilotem w ręce albo dostał mandat za przekroczony czas w strefie płatnego parkowania.

Wszystkie dane są przechowywane **lokalnie na urządzeniu**: aplikacja nie wymaga konta ani internetu (poza mapą).

---

## ✨ Funkcje

| | Funkcja | Opis |
|---|---|---|
| 📍 | **Zapis miejsca** | Pozycja z GPS albo ręczne wskazanie na mapie, gdy GPS jest niedostępny |
| 📷 | **Zdjęcie miejsca** | Z aparatu lub galerii: numer słupka, piętro, znak strefy |
| ⏰ | **Przypomnienie** | Powiadomienie lokalne X minut przed końcem opłaconego postoju |
| ⏱️ | **Licznik czasu** | Ile zostało do końca postoju albo ile minęło po czasie |
| 🧭 | **Prowadź do auta** | Otwiera nawigację do zapisanego miejsca |
| 🗂️ | **Historia** | Lista wcześniejszych parkowań z edycją i usuwaniem |
| 📤 | **Udostępnianie** | Wyślij komuś lokalizację auta (SMS, komunikator…) |
| 🌙 | **Tryb ciemny** | Jasny, ciemny albo zgodny z systemem |
| 📴 | **Działa offline** | Dane są lokalne; bez sieci znika tylko podkład mapy |

---

## 🛠️ Technologia

| Warstwa | Wybór |
|---|---|
| UI i nawigacja | [Ionic React](https://ionicframework.com/docs/react) 9 + React Router 6 |
| Warstwa natywna | [Capacitor](https://capacitorjs.com/) 9 |
| Język | TypeScript |
| Mapa | [Leaflet](https://leafletjs.com/) + [OpenStreetMap](https://www.openstreetmap.org/) |
| Dane | `@capacitor/preferences` (JSON) + `@capacitor/filesystem` (zdjęcia) |
| Funkcje urządzenia | `geolocation`, `camera`, `local-notifications`, `share`, `filesystem`, `haptics`, `network` |
| Build i testy | Vite, Vitest, Testing Library |

**Dlaczego Ionic + Capacitor + React?** To podejście hybrydowe zalecane w zadaniu: jeden kod w TypeScript i React
działa w przeglądarce (szybki podgląd w trakcie pracy) oraz jako natywna aplikacja na Androida. Ionic daje gotowe
komponenty wyglądające natywnie (zakładki, listy, alerty, tryb ciemny), a Capacitor udostępnia oficjalne pluginy do
GPS, aparatu i powiadomień z obsługą uprawnień. React znamy najlepiej, więc mogliśmy skupić się na funkcjach,
a nie na nauce frameworka.

---

## 🚀 Uruchomienie

### Wymagania

- [Node.js](https://nodejs.org/) **24** lub nowszy
- [Android Studio](https://developer.android.com/studio) **2026.1.4** lub nowsze (instaluje odpowiedni JDK i Android SDK); potrzebne tylko do builda na Androida
- Telefon z Androidem **8.0+** lub emulator

### Instalacja i tryb deweloperski

```bash
git clone https://github.com/Czopereq/whereparked.git
cd whereparked
npm install
cp .env.example .env      # Windows (PowerShell): Copy-Item .env.example .env
npm run dev               # aplikacja w przeglądarce
```

### Testy

```bash
npm test
```

### Build na Androida

```bash
npm run build
npx cap sync android
npx cap open android      # Android Studio → Build → Build APK(s)
```

Albo z wiersza poleceń:

```bash
cd android
./gradlew assembleDebug   # wynik: android/app/build/outputs/apk/debug/app-debug.apk
```

Gotowy plik APK będzie dostępny w sekcji [**Releases**](https://github.com/Czopereq/whereparked/releases).

> ℹ️ Repozytorium nie zawiera żadnych kluczy ani haseł. Konfiguracja środowiska jest w `.env` (ignorowany przez Git),
> a przykładowe wartości w `.env.example`.

---

## 📁 Struktura projektu

```
src/
├── models/        # typy danych (Parking, Settings)
├── services/      # logika i dostęp do funkcji urządzenia (GPS, aparat, powiadomienia, dane)
├── validation/    # walidacja formularza
├── context/       # stan aplikacji udostępniany widokom
├── hooks/         # useNetworkStatus, useCountdown
├── components/    # komponenty wielokrotnego użytku (mapa, licznik, wybór zdjęcia…)
├── pages/         # ekrany aplikacji
└── utils/         # obliczenia czasu, linki do map
```

Widoki (`pages/`) nie wywołują pluginów Capacitor bezpośrednio: robią to wyłącznie serwisy w `services/`.

---

## 🗺️ Mapowanie wymagań

| # | Wymaganie | Realizacja | Status |
|---|---|---|---|
| 1 | Min. 4 ekrany + nawigacja | `src/App.tsx` (zakładki), `src/pages/HomePage.tsx`, `ParkingFormPage.tsx`, `HistoryPage.tsx`, `ParkingDetailsPage.tsx`, `SettingsPage.tsx` | ⏳ |
| 2 | Formularz z walidacją | `src/pages/ParkingFormPage.tsx`, `src/validation/parkingValidation.ts` | ⏳ |
| 3 | Pełny CRUD | `src/services/parkingService.ts`, `src/context/ParkingContext.tsx` | ⏳ |
| 4 | Trwałość danych | `src/services/storageService.ts` (Preferences), `src/services/photoService.ts` (Filesystem) | ⏳ |
| 5 | Funkcje natywne + uprawnienia | `src/services/locationService.ts`, `photoService.ts`, `notificationService.ts`, `shareService.ts`, `hapticsService.ts` | ⏳ |
| 6 | Build na Androida | `android/`, APK w Releases | ⏳ |
| — | Obsługa błędów (sieć, uprawnienia, dane, puste listy) | `src/hooks/useNetworkStatus.ts`, `src/components/OfflineBanner.tsx`, `EmptyState.tsx` | ⏳ |
| — | Wskaźniki ładowania | `src/pages/ParkingFormPage.tsx`, `HomePage.tsx` | ⏳ |
| — | Brak sekretów w repo | `.gitignore`, `.env.example` | ⏳ |
| ➕ | Tryb ciemny | `src/services/settingsService.ts`, `src/pages/SettingsPage.tsx` | ⏳ |
| ➕ | Mapa | `src/components/ParkingMap.tsx` | ⏳ |
| ➕ | Testy jednostkowe | `src/**/*.test.ts(x)` | ⏳ |
| ➕ | APK w Releases | zakładka Releases | ⏳ |

✅ zrobione · ⏳ w trakcie / zaplanowane · ➕ element dodatkowy

---

## 📸 Zrzuty ekranu

_Pojawią się, gdy powstaną główne widoki._

<!--
| Start | Formularz | Historia | Szczegóły | Ustawienia |
|---|---|---|---|---|
| ![Start](docs/screenshots/home.png) | ![Formularz](docs/screenshots/form.png) | ![Historia](docs/screenshots/history.png) | ![Szczegóły](docs/screenshots/details.png) | ![Ustawienia](docs/screenshots/settings.png) |
-->

---

## 🧩 Napotkane problemy

_Uzupełniane na bieżąco w trakcie realizacji._

---

## 📈 Postęp prac

- [ ] Szkielet projektu (Ionic React + Capacitor)
- [ ] Modele danych, walidacja, zapis danych
- [ ] Serwisy natywne: GPS, aparat, powiadomienia, udostępnianie
- [ ] Ekrany: Start, Formularz, Historia, Szczegóły, Ustawienia
- [ ] Tryb ciemny
- [ ] Build na Androida i APK w Releases
- [ ] Zrzuty ekranu i opis problemów
