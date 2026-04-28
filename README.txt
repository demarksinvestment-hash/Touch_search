STYL Stable Master Sync + Music Tabs Fix

What changed:
- rebuilt from the stable single playback build
- added Master Sync Mode safely
- broadcast now happens only on direct user actions (tab taps and swipes)
- remote Firebase updates no longer rebroadcast, preventing blinking/loops
- added music tabs:
  - R&B 80s
  - R&B 90s

Use:
- tablets: live.html
- phone: admin-live.html


Media mode layout added:
- iframe becomes larger whenever YouTube, News, Sports, Music, Book, or VIP is opened
- slim premium sidebar stays visible
- QR code remains visible in a smaller size during media mode
- home mode keeps the fuller dashboard layout


Admin home control added:
- Added Home / Stop Media button to admin panel
- Tapping it sends tablets back to Home
- Stops active media remotely on all connected tablets

True Remote Admin Panel added:
- matching remote buttons for Home, YouTube, News, Sports, Music, Book, and VIP
- matching music buttons for Executive, Vibe, Party, R&B 80s, and R&B 90s
- phone admin now behaves like a real remote for all connected tablets


Visual upgrade:
- Admin buttons now match dashboard style (black + gold luxury theme)
- Improved spacing, hover effect, and layout
- Better usability on phone (larger touch targets)


Scrolling message editor added to STYL True Remote Admin Panel (Styled):
- admin now has a Scrolling Message field
- Save Profile Settings updates the scrolling text on all connected tablets


Repaired build:
- Fixed broken tabs caused by config self-reference runtime error.
- Spotify is inside Music submodes only.
- Afrobeats replaces R&B 90s.
- Checks: {'no_config_self_refs': True, 'spotify_not_top_tab': True, 'spotify_music_submode': True, 'afrobeats_submode': True, 'dashboard_js_syntax': True, 'admin_js_syntax': True}


Corrected Live Playlist Sync:
- QR and Open Spotify button appear only when Music > Spotify is selected.
- Admin includes Spotify Rider Phone Link, Live Sync toggle, and refresh interval.
- Dashboard refreshes Spotify playlist while Spotify mode is active.


Simple Admin Fixed Sync:
- Based on the last working Live Playlist Sync Final FIXED build.
- Only admin-live.html was simplified.
- Hidden compatibility elements kept so the working admin-firebase.js still has every expected ID.
- Sync error now displays the Firebase error code/message.


Connected Realtime Database build:
- Uses Firebase Realtime Database instead of Firestore.
- Your provided Firebase config is already installed.
- Path used: styl/liveProfile.
- Simplified admin included.
- WiFi updated to stylblackcar / rideinluxury.


Live Request System:
- Added request.html for riders to submit song requests.
- Spotify QR points to request.html by default.
- Admin shows latest Music Requests in real time and can clear them.

YouTube Elite Mode:
- Adds YouTube Elite inside Music.
- Riders can search directly on tablet.
- Uses YouTube embed search URL inside music iframe.
- Admin button and editable start link included.


Fix pack:
- Spotify QR defaults to the full request page URL, not relative request.html.
- Admin music requests now include Play on Tablet.
- YouTube Elite search now shows local suggestions while typing.
- YouTube Elite touch targets improved for tablets.


Request Play Actual Song Fix:
- Fixed YouTube Elite mode key being lowercased to youtubelite.
- This caused requested songs to fall back to Executive default.
- Admin "Play on Tablet" now opens the rider's requested song search in YouTube Elite.


YouTube Elite Touch/Search Fix:
- Added pointer/touch delegation for Music submode buttons.
- YouTube Elite Search / Play now force-reloads iframe with requested search.
- Added Open YouTube fallback link because YouTube can block search pages inside iframe on some devices.
- Admin Play on Tablet sends a nonce so tablets react even when already in YouTube Elite.
