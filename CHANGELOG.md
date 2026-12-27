## v5.1.1 — Agenda et arrondis sur les visuels Simple

- **Agenda** — La ligne « Prochaine consigne » affiche l’heure et, si l’option est activée, le nom de l’événement sans le code HTML de son icône.
- **Simple Light et Simple Dark** — Sur PC et mobile, la consigne et la température ambiante sont arrondies au dixième dans le cercle. Les boutons + et − utilisent la valeur exacte. Par exemple, une consigne de 19,75 °C s’affiche à 19,8 °C et un appui sur + envoie 20,75 °C.

Vos réglages sont conservés. Sur les petites tuiles PC des visuels historiques, les noms d’événements longs peuvent encore être tronqués.

## v5.1.1 — Calendar and rounding in Simple layouts

- **Calendar** — The next setpoint shows the time and, when enabled, the event name without the icon’s HTML markup.
- **Simple Light and Simple Dark** — On desktop and mobile, the dial rounds room temperature and setpoint to one decimal place. The + and − buttons use the exact setpoint. For example, 19.75 °C appears as 19.8 °C and tapping + sends 20.75 °C.

Existing settings are preserved. Long event names may still be clipped on small desktop widgets using the older layouts.

## v5.1 — CO₂, température ambiante et modes sur mobile

- **CO₂** — Les six visuels peuvent afficher une mesure de CO₂. Dans **Options → Sonde CO₂ (ppm)**, sélectionnez une commande numérique en ppm. Laissez le champ vide pour masquer la mesure.
- **Simple Light et Simple Dark** — Cochez **Afficher la température ambiante en premier** pour inverser l’affichage par défaut. Un clic sur le cercle affiche l’autre valeur pendant cinq secondes. Le cercle de chauffe retrouve sa couleur lorsque les couleurs par défaut sont utilisées.
- **Mobile** — Les modes défilent dans la tuile lorsque la place manque. Les titres longs sont tronqués. Sur Lightatmo et Darkatmo, les températures à deux décimales tiennent dans le cadran.
- **Dashboard** — Recherchez « Thermo », « thermoAlternateView » ou un tag de l’équipement pour retrouver les six visuels. La recherche par nom fonctionne aussi sur Halo.

Les réglages existants sont conservés. Sur PC, les problèmes d’affichage connus des petites tuiles Dark, Lightatmo et Darkatmo restent présents.

## v5.1 — CO₂, room temperature and mobile modes

- **CO₂** — All six layouts can display CO₂ readings. Under **Options → CO₂ sensor (ppm)**, select a numeric command in ppm. Leave the field empty to hide the reading.
- **Simple Light and Simple Dark** — Enable **Show room temperature first** to change the default reading. Tap the circle to see the other value for five seconds. The heating ring now uses a visible colour with the default settings.
- **Mobile** — Scroll through modes within the widget when space is limited. Long titles are truncated. Two-decimal temperatures fit inside the Lightatmo and Darkatmo displays.
- **Dashboard** — Search for “Thermo”, “thermoAlternateView” or an equipment tag to find any layout. Searching by equipment name now also works on Halo.

Existing settings are preserved. Known layout issues on small Dark, Lightatmo and Darkatmo desktop widgets remain.

## v5.0.1 — Halo dans les Designs Jeedom

Correction d’un problème qui pouvait rendre la tuile Halo invisible dans les Designs Jeedom, notamment après un changement de visuel. Après la mise à jour, rechargez la page du Design. Vous pouvez conserver vos équipements et leurs réglages.

## v5.0.1 — Halo in Jeedom Designs

Fixed an issue that could hide the Halo widget in Jeedom Designs, especially after switching templates. Reload the Design page after updating. You can keep your existing widgets and settings.

## v5.0 — Halo

Halo devient le visuel par défaut des nouveaux widgets ThermoAlternateView. Les widgets existants conservent leur apparence, y compris ceux créés sans sélection explicite d’un visuel.

- Réglez la consigne au demi-degré en touchant le cercle, en déplaçant la poignée ou avec les touches + et −.
- Suivez la chauffe et l’écart à la consigne au dixième de degré. « En attente » indique que la régulation reste active. « À l’arrêt » correspond à un arrêt volontaire.
- Redimensionnez la tuile pour passer du portrait au paysage ou au format compact sur PC et mobile.
- Retrouvez les modes, l’humidité, la température extérieure, la puissance et la prochaine consigne selon les commandes et les options disponibles.

Pour essayer Halo, ouvrez le widget dans ThermoAlternateView, sélectionnez **Halo** dans **Template** et sauvegardez. Vous pouvez revenir à votre ancien visuel dans cette même liste. Le plugin Thermostat reste nécessaire.

## v5.0 — Halo (English)

Halo is the default design for new ThermoAlternateView widgets. Existing widgets keep their appearance, including those created without an explicit template selection.

- Tap the ring, drag the handle or use the + and − buttons to adjust the setpoint in half-degree steps.
- Check the heating status and the temperature gap to the nearest tenth of a degree. “Idle” means regulation is still enabled. “Off” indicates a deliberate stop.
- Resize the tile to switch between portrait, landscape and compact layouts on desktop and mobile.
- Show modes, humidity, outdoor temperature, power and the next scheduled setpoint according to the available commands and settings.

To try Halo, open your widget in ThermoAlternateView, select **Halo** under **Template** and save. You can switch back to your previous design in the same list. The Thermostat plugin is still required.
