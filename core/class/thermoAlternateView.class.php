<?php

/* This file is part of Jeedom.
 *
 * Jeedom is free software: you can redistribute it and/or modify
 * it under the terms of the GNU General Public License as published by
 * the Free Software Foundation, either version 3 of the License, or
 * (at your option) any later version.
 *
 * Jeedom is distributed in the hope that it will be useful,
 * but WITHOUT ANY WARRANTY; without even the implied warranty of
 * MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See the
 * GNU General Public License for more details.
 *
 * You should have received a copy of the GNU General Public License
 * along with Jeedom. If not, see <http://www.gnu.org/licenses/>.
 */

/* * ***************************Includes********************************* */
require_once dirname(__FILE__) . '/../../../../core/php/core.inc.php';

class thermoAlternateView extends eqLogic
{
    /*     * *************************Attributs****************************** */



    /*     * ***********************Methode static*************************** */

    /*
     * Fonction exécutée automatiquement toutes les minutes par Jeedom
      public static function cron() {

      }
     */


    /*
     * Fonction exécutée automatiquement toutes les heures par Jeedom
      public static function cronHourly() {

      }
     */

    /*
     * Fonction exécutée automatiquement tous les jours par Jeedom
      public static function cronDayly() {

      }
     */



    /*     * *********************Méthodes d'instance************************* */

    public function preInsert()
    {
        // Une ancienne configuration sans visuel doit continuer à afficher Lightatmo.
        if (!$this->getConfiguration('template')) {
            $this->setConfiguration('template', 'halo');
        }
        if ($this->getConfiguration('template') === 'halo' && trim((string) $this->getConfiguration('thermoUnit')) === '') {
            $this->setConfiguration('thermoUnit', '°C');
        }
    }

    public function postInsert()
    {
    }

    public function preSave()
    {
    }

    public function postSave()
    {
    }

    public function preUpdate()
    {
    }

    public function postUpdate()
    {
    }

    public function preRemove()
    {
    }

    public function postRemove()
    {
    }

    /*
     * Non obligatoire mais permet de modifier l'affichage du widget si vous en avez besoin */
    public function toHtml($_version = 'dashboard')
    {
        $replace = $this->preToHtml($_version);
        if (!is_array($replace)) {
            return $replace;
        }
        $version = jeedom::versionAlias($_version);

        $idThermostat = $this->getConfiguration('thermostat');
        $template = $this->getConfiguration('template');
        $searchTags = $replace['#tags#'] ?? '';
        // Le titre personnalisé de Halo ne correspond pas au sélecteur .widget-name > a du Dashboard.
        if ($template === 'halo' && $version === 'dashboard') {
            $searchTags = trim($searchTags . ' ' . $replace['#name#']);
        }
        $replace['#searchTags#'] = htmlspecialchars($searchTags, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
        $isVisibleTempExt = $this->getConfiguration('isvisibletempext');
        $isVisibleHygrometrie = $this->getConfiguration('isvisibleHygrometrie');
        $cmdHygrometrie = $this->getConfiguration('cmdHygrometrie');
        $isVisiblePuissance = $this->getConfiguration('isvisiblePuissance');
        $isvisibleVerrou = $this->getConfiguration('isvisibleVerrou');
        $isvisibleStatistiques = $this->getConfiguration('isvisibleStatistiques');
        $isVisibleConsigne = $this->getConfiguration('isVisibleConsigne');
        $isEnableBackColorStd = $this->getConfiguration('isEnableBackColorStd');
        $isDisabledMode = $this->getConfiguration('isDisabledMode');
        $isDefaultFlameColor = $this->getConfiguration('isDefaultFlameColor');
        $flameColor = $this->getConfiguration('flameColor');
        $isDefaultFanColor = $this->getConfiguration('isDefaultFanColor');
        $fanColor = $this->getConfiguration('fanColor');
        $isDefaultWaitColor = $this->getConfiguration('isDefaultWaitColor');
        $waitColor = $this->getConfiguration('waitColor');
        $isDefaultLockColor = $this->getConfiguration('isDefaultLockColor');
        $lockColor = $this->getConfiguration('lockColor');
        $thermoUnit = $this->getConfiguration('thermoUnit');
        $isVisibleEvent = $this->getConfiguration('isVisibleEvent');
        $thermostat = eqLogic::byId($idThermostat);
        if (!is_object($thermostat)) {
            return template_replace($replace, '<div class="eqLogic-widget eqLogic allowResize" data-eqLogic_id="#id#" data-eqLogic_uid="#uid#" data-eqType="#eqType#" data-tags="#searchTags#" style="width:#width#;min-height:60px;padding:8px">' . __('Thermostat lié introuvable', __FILE__) . '</div>');
        }

        $islocked = 0;
        $mode = "";
        $statut = ""; // Arrêté
        $cmdStatutId = 0;
        $cmdModeId = 0;
        $cmdTempInterId = 0;
        $cmdTempExterId = 0;
        $cmdHygrometrieId = 0;
        $tempConsigneId = 0;
        $cmdTempInterHisto = "";
        $cmdTempExterHisto = "";
        $cmdHygrometrieHisto = "";
        $cmdLockId = 0;
        $cmdUnlockId = 0;
        $cmdThermostatId = 0;
        $tempInterieure = 0;
        $tempExterieure = 0;
        $hygrometrie = 0;
        $modes = array();
        $modesoff = array();
        $htmlModes = "";
        $htmlModesMobile = "";
        $modeIcon = "";
        $nextEvent = "";

        // Une commande facultative, sans valeur fictive si la sonde est indisponible.
        $replace['#co2#'] = '';
        $replace['#co2Height#'] = '';
        $co2Id = trim((string) $this->getConfiguration('cmdCo2'), '# ');
        if (ctype_digit($co2Id) && (int) $co2Id > 0) {
            $sensor = cmd::byId($co2Id);
            if (is_object($sensor) && $sensor->getType() === 'info' && $sensor->getSubType() === 'numeric') {
                try {
                    $ppm = $sensor->execCmd();
                } catch (Throwable $e) {
                    $ppm = null;
                }
                $value = is_numeric($ppm) && $ppm >= 0 ? round($ppm) : '—';
                $attrs = ' data-cmd_id="' . (int) $sensor->getId() . '" class="tav-co2'
                    . ($sensor->getIsHistorized() ? ' history cursor' : '') . '"';
                if ($template === 'halo') {
                    $replace['#co2#'] = '<span' . $attrs . '>CO₂ (ppm)<strong><b>' . $value . '</b></strong></span>';
                } else {
                    $replace['#co2#'] = '<div' . $attrs . ' style="background:#263746;color:#fff;height:22px;line-height:22px;text-align:center;font-size:13px">CO₂ <b>' . $value . '</b> ppm</div>';
                    $replace['#co2Height#'] = ' style="height:calc(100% - 22px)"';
                }
            }
        }

        //Commande d'hygrométrie
        $commande = cmd::byId(str_replace('#', '', $cmdHygrometrie));
        if ($commande) {
            $cmdHygrometrieId = $commande->getId();
            $hygrometrie = round($commande->execCmd(), 1);
            $cmdHygrometrieHisto = $commande->getIsHistorized();
        }

        $haloButtons = '';
        $haloNames = array();
        //Parcours chaque commande du thermostat
        foreach (cmd::byEqLogicId($idThermostat) as $commande) {
            switch ($commande->getLogicalId()) {
                case "modeAction":
                    if ($commande->getIsVisible()) {
                        $modes[strtolower($commande->getName())] = $commande->getId();
                        if ($template === 'halo') {
                            $haloNames[$commande->getId()] = $commande->getName();
                        }
                    }
                    break;
                case "off":
                    if ($commande->getIsVisible()) {
                        $modesoff[strtolower($commande->getName())] = $commande->getId();
                        if ($template === 'halo') {
                            $haloNames[$commande->getId()] = $commande->getName();
                        }
                    }
                    break;
                case "lock":
                    $cmdLockId = $commande->getId();
                    break;
                case "unlock":
                    $cmdUnlockId = $commande->getId();
                    break;
                case "lock_state":
                    if ($template === 'halo') {
                        $haloLockStateId = $commande->getId();
                    }
                    $islocked = $commande->execCmd();
                    break;
                case "thermostat":
                    $cmdThermostatId = $commande->getId();
                    if ($template === 'halo') {
                        $haloMin = $commande->getConfiguration('minValue');
                        $haloMax = $commande->getConfiguration('maxValue');
                    }
                    break;
                case "status":
                    $cmdStatutId = $commande->getId();
                    $statut = $commande->execCmd();
                    break;
                case "mode":
                    $cmdModeId = $commande->getId();
                    $mode = strtolower($commande->execCmd());
                    break;
                case "temperature":
                    $cmdTempInterId = $commande->getId();
                    $tempInterieure = $commande->execCmd();
                    $cmdTempInterHisto = $commande->getIsHistorized();
                    break;
                case "temperature_outdoor":
                    $cmdTempExterId = $commande->getId();
                    $tempExterieure = $commande->execCmd();
                    $cmdTempExterHisto = $commande->getIsHistorized();
                    break;
                case "power":
                    $cmdPuissanceId = $commande->getId();
                    $puissance = $commande->execCmd();
                    $cmdPuissanceHisto = $commande->getIsHistorized();
                    break;
                case "order":
                    $tempConsigneId = $commande->getId();
                    $tempConsigne = $commande->execCmd();
                    $cmdConsigneHisto = $commande->getIsHistorized();
                    break;
            }
        }
        $modesCompatibles = array(
            'confort' => __('confort', __FILE__),
            'eco' => __('eco', __FILE__),
            'absent' => __('absent', __FILE__),
            'off' => __('off', __FILE__),
            'vacances' => __('vacances', __FILE__),
            'nuit' => __('nuit', __FILE__),
            'jour' => __('jour', __FILE__),
            'confort-2' => __('confort-2', __FILE__),
            'horsgel' => __('horsgel', __FILE__),
            'boost' => __('boost', __FILE__),
            'homework' => __('télétravail', __FILE__),
            'chimney' => __('cheminée', __FILE__),
            'shower' => __('douche', __FILE__),
            'towel' => __('serviettes', __FILE__),
            'bath' => __('bain', __FILE__)
        );

        //modes dans l'ordre de création
        asort($modes);
        $modes = array_merge($modes, $modesoff);

        if ($isDisabledMode != "1") {
            foreach ($modes as $modeActionName => $modeActionId) {
                $modeEscapeActionName = str_replace(' ', '', $modeActionName);
                $modeNameHtml = htmlspecialchars($modeActionName, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
                $modeLabelHtml = htmlspecialchars(ucfirst($modeActionName), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
                $modeKeyHtml = htmlspecialchars($modeEscapeActionName, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');

                $modeFr = array_search($modeEscapeActionName, $modesCompatibles);
                if ($modeFr != false) {
                    $modeIcon = $modeFr;
                } else {
                    switch ($modeEscapeActionName) {
                        case 'vacance':
                            $modeIcon = 'vacances';
                            break;
                        case 'serviette':
                            $modeIcon = 'towel';
                            break;
                        default:
                            $modeIcon = 'other';
                    }
                }

                if ($template === 'halo') {
                    // Conserver les noms configurés, même si la langue de Jeedom change.
                    $aliases = array('Éco'=>'eco', 'éco'=>'eco', 'comfort'=>'confort', 'away'=>'absent', 'absence'=>'absent',
                        'night'=>'nuit', 'day'=>'jour', 'vacation'=>'vacances', 'nofrost'=>'horsgel',
                        'télétravail'=>'homework', 'cheminée'=>'chimney', 'douche'=>'shower',
                        'serviettes'=>'towel', 'bain'=>'bath', 'arrêt'=>'off');
                    if (isset($modesCompatibles[$modeEscapeActionName])) {
                        $modeIcon = $modeEscapeActionName;
                    } elseif (isset($aliases[$modeEscapeActionName])) {
                        $modeIcon = $aliases[$modeEscapeActionName];
                    }
                    $label = htmlspecialchars($haloNames[$modeActionId], ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
                    $haloButtons .= '<button type="button" data-role="none" data-action="' . (int) $modeActionId . '" title="' . $label . '">'
                        . '<svg aria-hidden="true"><use href="plugins/thermoAlternateView/desktop/images/images.svg#shape-icon-' . $modeIcon . '"></use></svg>'
                        . '<span>' . $label . '</span></button>';
                    continue;
                }

                if ($mode == $modeActionName) {
                    $htmlModes = $htmlModes . '<span class="thermo-switch-on thermo-tooltip"><span class="thermo-tooltiptext">' . $modeLabelHtml . '</span><svg data-mode="' . $modeKeyHtml . '" data-mode-humanname="' . $modeNameHtml . '" class="thermo-mode-label thermo-mode-label-on"><use style="visibility: hidden;" xlink:href="plugins/thermoAlternateView/desktop/images/images.svg#shape-icon-' . $modeIcon . '" /></svg><svg class="thermo-mode-switch" data-cmd_id=' . $modeActionId . '><use xlink:href="plugins/thermoAlternateView/desktop/images/images.svg#shape-switch-on" /></svg></span>';
                    $htmlModesMobile = $htmlModesMobile . '<span class="thermo-switch-on"><svg data-mode="' . $modeKeyHtml . '" data-mode-humanname="' . $modeNameHtml . '" class="thermo-mode-label thermo-mode-label-on"><use xlink:href="plugins/thermoAlternateView/desktop/images/images.svg#shape-icon-' . $modeIcon . '" /></svg><svg style="display:none;" class="thermo-mode-switch" data-cmd_id=' . $modeActionId . '></svg></span>';
                } else {
                    $htmlModes = $htmlModes . '<span class="thermo-switch-off thermo-tooltip"><span class="thermo-tooltiptext">' . $modeLabelHtml . '</span><svg data-mode="' . $modeKeyHtml . '" data-mode-humanname="' . $modeNameHtml . '" class="thermo-mode-label"><use style="visibility: hidden;" xlink:href="plugins/thermoAlternateView/desktop/images/images.svg#shape-icon-' . $modeIcon . '" /></svg><svg class="thermo-mode-switch" data-cmd_id=' . $modeActionId . '><use xlink:href="plugins/thermoAlternateView/desktop/images/images.svg#shape-switch-off" /></svg></span>';
                    $htmlModesMobile = $htmlModesMobile . '<span class="thermo-switch-off"><svg data-mode="' . $modeKeyHtml . '" data-mode-humanname="' . $modeNameHtml . '" class="thermo-mode-label"><use xlink:href="plugins/thermoAlternateView/desktop/images/images.svg#shape-icon-' . $modeIcon . '" /></svg><svg style="display:none;" class="thermo-mode-switch" data-cmd_id=' . $modeActionId . '></svg></span>';
                }
            }
        }

        //Prochaine consigne
        $replace['#nextConsigne-visible#'] = $isVisibleConsigne == "1" ? "block" : "none";

        if ($isVisibleConsigne == '1') {
            $nextEvent = thermoAlternateView::getNextEventCalendar($thermostat, $isVisibleEvent);
        }

        //Icone de verrouillage
        if ($islocked == 1) {
            $replace['#lock-icon#'] = '#shape-lock-on';
            $replace['#lock-id#'] = $cmdUnlockId;
            $replace['#lock-id2#'] = $cmdLockId;
        } else {
            $replace['#lock-icon#'] = '#shape-lock-off';
            $replace['#lock-id#'] = $cmdLockId;
            $replace['#lock-id2#'] = $cmdUnlockId;
        }
        $replace['#lock-visible#'] = $isvisibleVerrou == "1" ? "block" : "none";

        //Couleur du cadenna
        $replace['#thermo-islockColor#'] = $isDefaultLockColor == "1" || $islocked == 0 ? "" : "fill:" . $lockColor;
        $replace['#thermo-lockColor#'] = $isDefaultLockColor == "1" ? "" : $lockColor;

        //Couleur du widget
        empty($template) || $template === "default" ? $cssTempate = '' : $cssTempate = ucfirst($template);
        $replace['#thermo-cover#'] = $isEnableBackColorStd == "1" ? "" : "thermo" . $cssTempate . "-cover-color";
        $replace['#thermo-widget-name#'] = $isEnableBackColorStd == "1" ? "" : "thermo" . $cssTempate . "-widget-name";
        $replace['#thermo-back#'] = $isEnableBackColorStd == "1" ? "" : "thermo" . $cssTempate . "-back-color";

        //Couleur de la flamme
        $replace['#thermo-flameColor#'] = $isDefaultFlameColor == "1" ? "" : $flameColor;

        //Couleur du mode suspendu
        $replace['#thermo-waitColor#'] = $isDefaultWaitColor == "1" ? "" : $waitColor;

        //Couleur du mode climatisation
        $replace['#thermo-fanColor#'] = $isDefaultFanColor == "1" ? "" : $fanColor;

        $simple = in_array($template, array('simplelight', 'simpledark'), true);
        if ($simple) {
            $replace['#roomFirst#'] = $this->getConfiguration('roomFirst') == '1' ? 'true' : 'false';
            $replace['#simpleOff#'] = $mode === 'off' ? 'true' : 'false';
            // Les cercles CSS ne peuvent pas hériter du remplissage des icônes SVG.
            foreach (array('flame'=>'#ef783d', 'fan'=>'#3498db', 'wait'=>'#d69a16') as $key => $color) {
                $tag = '#thermo-' . $key . 'Color#';
                if (empty($replace[$tag])) $replace[$tag] = $color;
            }
        }

        //Taille par défaut du widget
        if ($template === "default") {
            $template = '';
        }

        // Jeedom peut fournir une largeur sans hauteur. Éviter la mesure des icônes avant chargement du CSS.
        if ($template !== 'halo') {
            $autoWidth = empty($replace['#width#']) || $replace['#width#'] === 'auto';
            if (empty($replace['#height#']) || $replace['#height#'] === 'auto') {
                $replace['#height#'] = $template === 'dark' ? '250px' : '300px';
                if ($autoWidth) {
                    $replace['#width#'] = $template === 'dark' ? '380px' : '300px';
                }
            }
        }

        if ($template === 'halo') {
            $template = '_halo';
            if (empty($replace['#width#']) || $replace['#width#'] === 'auto') {
                $replace['#width#'] = $version === 'mobile' ? '300px' : '320px';
            }
            if (empty($replace['#height#']) || $replace['#height#'] === 'auto') {
                $replace['#height#'] = $version === 'mobile' ? '480px' : '450px';
            }
            $replace['#haloReached#'] = __('Cible atteinte', __FILE__);
            $replace['#haloUp#'] = __('à gagner', __FILE__);
            $replace['#haloDown#'] = __('à perdre', __FILE__);
            $replace['#haloStats#'] = __('Statistiques', __FILE__);
            $replace['#haloLock#'] = __('Verrouillage', __FILE__);
            $replace['#haloIndoor#'] = __('Intérieur', __FILE__);
            $replace['#haloLower#'] = __('Baisser la consigne', __FILE__);
            $replace['#haloTarget#'] = __('Consigne', __FILE__);
            $replace['#haloRaise#'] = __('Monter la consigne', __FILE__);
            $replace['#haloMode#'] = __('Mode', __FILE__);
            $replace['#haloOutdoor#'] = __('Extérieur', __FILE__);
            $replace['#haloHumidity#'] = __('Humidité', __FILE__);
            $replace['#haloPower#'] = __('Puissance', __FILE__);
            $halo = array(
                'locale' => __('Chauffage', __FILE__) === 'Heating' ? 'en' : 'fr',
                'lockState' => isset($haloLockStateId) ? $haloLockStateId : 0,
                'locked' => (int) $islocked, 'lock' => $cmdLockId, 'unlock' => $cmdUnlockId,
                'min' => isset($haloMin) ? $haloMin : '', 'max' => isset($haloMax) ? $haloMax : '',
                'status' => $statut, 'mode' => $mode,
                'showEventName' => $isVisibleEvent == '1',
                'heat' => __('Chauffage', __FILE__), 'cool' => __('Climatisation', __FILE__),
                'wait' => __('Suspendu', __FILE__),
                'labels' => array(
                    'heat' => __('En chauffe', __FILE__), 'cool' => __('Refroidissement', __FILE__),
                    'wait' => __('Suspendu', __FILE__), 'idle' => __('En attente', __FILE__),
                    'off' => __('À l’arrêt', __FILE__)
                )
            );
            $replace['#haloModes#'] = $haloButtons;
            $replace['#halo#'] = htmlspecialchars(json_encode($halo), ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
        } elseif (!empty($template)) {
            $htmlModes = str_replace("thermo-", "thermo" . ucfirst($template) . "-", $htmlModes);
            $htmlModesMobile = str_replace("thermo-", "thermo" . ucfirst($template) . "-", $htmlModesMobile);
            $template = '_' . $template;
        }

        //Commandes Info
        $replace["#statut-id#"] = $cmdStatutId;
        $replace["#mode-id#"] = $cmdModeId;
        $replace["#thermo-unit#"] = $thermoUnit;
        $replace['#thermo-mode#'] = $htmlModes;
        $replace['#thermo-mode-mobile#'] = $htmlModesMobile;
        $replace['#thermostat-id#'] = $cmdThermostatId;
        $replace['#statistics-url#'] = "index.php?v=d&m=thermostat&p=panel&object_id=" . $thermostat->getObject_id();
        $replace['#statistics-visible#'] = $isvisibleStatistiques == "1" ? "block" : "none";

        //Statut
        switch ($statut) {
            case __('Chauffage', __FILE__):
                $replace['#statut-icon#'] = "#shape-icon-flame";
                $replace['#statut-color#'] = $isDefaultFlameColor == "1" ? "" : "fill:" . $flameColor;
                $replace['#statut-color-init#'] = $isDefaultFlameColor == "1" ? "" : $flameColor;
                break;

            case __('Suspendu', __FILE__):
                $replace['#statut-icon#'] = "#shape-icon-wait";
                $replace['#statut-color#'] = $isDefaultWaitColor == "1" ? "" : "fill:" . $waitColor;
                $replace['#statut-color-init#'] = $isDefaultWaitColor == "1" ? "" : $waitColor;
                break;

            case __('Climatisation', __FILE__):
                $replace['#statut-icon#'] = "#shape-icon-fan";
                $replace['#statut-color#'] = $isDefaultFanColor == "1" ? "" : "fill:" . $fanColor;
                $replace['#statut-color-init#'] = $isDefaultFanColor == "1" ? "" : $fanColor;
                break;

            default:
                $replace['#statut-icon#'] = "";
                $replace['#statut-color#'] = "";
        }

        if ($simple) {
            $colors = array('Chauffage'=>'flame', 'Heating'=>'flame', 'Climatisation'=>'fan',
                'Air conditioning'=>'fan', 'Suspendu'=>'wait', 'Suspended'=>'wait');
            $replace['#statut-color-init#'] = isset($colors[$statut]) ? $replace['#thermo-' . $colors[$statut] . 'Color#'] : '';
        }

        //Températures
        if (stripos($tempInterieure, '.') === false) {
            $entier = $tempInterieure;
            $decimale = '';
        } else list($entier, $decimale) = explode(".", $tempInterieure);

        $replace['#tempInterieure1#'] = $entier;
        $replace['#tempInterieure2#'] = $decimale;
        $replace['#tempInterieure-id#'] = $cmdTempInterId;
        $replace['#temperature-value#'] = $simple && is_numeric($tempInterieure) ? round($tempInterieure, 1) : $tempInterieure;
        $replace['#temperature-histo#'] = $cmdTempInterHisto == "1" ? "history cursor" : "";

        $replace['#tempExterieure-id#'] = $cmdTempExterId;
        $replace['#tempExterieure-value#'] = $tempExterieure;
        $replace['#tempExterieure-visible#'] = $isVisibleTempExt == "1" ? "block" : "none";
        $replace['#tempExterieure-histo#'] = $cmdTempExterHisto == "1" ? "history cursor" : "";

        //Humidité
        if (!isset($cmdHygrometrieId)) {
            $cmdHygrometrieId = '';
            $hygrometrie = '';
            $cmdHygrometrieHisto = '';
        }
        $replace['#hygrometrie-id#'] = $cmdHygrometrieId;
        $replace['#hygrometrie-value#'] = $hygrometrie;
        $replace['#hygrometrie-visible#'] = $isVisibleHygrometrie == "1" ? "block" : "none";
        $replace['#hygrometrie-histo#'] = $cmdHygrometrieHisto == "1" ? "history cursor" : "";

        //Puissance
        if (!isset($cmdPuissanceId)) {
            $cmdPuissanceId = '';
            $puissance = '';
            $cmdPuissanceHisto = '';
        }
        $replace['#puissance-id#'] = $cmdPuissanceId;
        $replace['#puissance-value#'] = $puissance;
        $replace['#puissance-visible#'] = $isVisiblePuissance == "1" ? "block" : "none";
        $replace['#puissance-histo#'] = $cmdPuissanceHisto == "1" ? "history cursor" : "";


        if (stripos($tempConsigne, '.') === false) {
            $entier = $tempConsigne;
            $decimale = '';
        } else list($entier, $decimale) = explode(".", $tempConsigne);

        $replace['#tempConsigne1#'] = $entier;
        $replace['#tempConsigne2#'] = $decimale;
        $replace['#consigne-id#'] = $tempConsigneId;
        $replace['#consigne-value#'] = $tempConsigne;
        if ($simple) {
            // Les boutons +/- continuent de calculer à partir de la consigne exacte.
            $replace['#simpleTarget#'] = is_numeric($tempConsigne) ? round($tempConsigne, 1) : $tempConsigne;
        }
        $replace['#consigne-histo#'] = $cmdConsigneHisto == "1" ? "history cursor" : "";

        $replace['#thermo-eqLogicId#'] = $idThermostat;
        $replace['#thermo-nextOccurence#'] = htmlspecialchars($nextEvent, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');

        $parameters = $this->getDisplay('parameters');
        if (is_array($parameters)) {
            foreach ($parameters as $key => $value) {
                $replace['#' . $key . '#'] = $value;
            }
        }

        return template_replace($replace, getTemplate('core', $version, 'thermoAlternateView_display' . $template, 'thermoAlternateView'));
    }

    public static function getNextEventCalendar($thermostat, $displayName)
    {

        $return = "";

        try {
            $calendar_events = thermoAlternateView::getLinkCalendar($thermostat);

            if (count($calendar_events) > 0) {
                //Récupération des évènements du calendrier
                $startDate = date('Y-m-d H:i:s', strtotime('-1 days ' . date('Y-m-d H:i:s')));
                $endDate = date('Y-m-d H:i:s', strtotime('+2 days ' . date('Y-m-d H:i:s')));
                $events = calendar_event::calculeEvents($calendar_events, $startDate, $endDate);
                
                //Récupération de l'évènement en court
                $now = new DateTime();
                $prevEventEnd = (clone $now)->modify('-1 second');

                //tri par date
                usort($events, function ($a, $b) {
                    return strtotime($a['start']) - strtotime($b['start']);
                });

                $prevEventHasEndCmd = true;
                
                foreach ($events as $event) {
                    
                    //Récupération de l'évènement associé à l'occurrence
                    $searchedValue = $event['id'];
                    $mainEvent = array_filter(
                        $calendar_events,
                        function ($e) use (&$searchedValue) {
                            return $e->getid() == $searchedValue;
                        }
                    );
                    //Vérifie si une commande de fin est présente
                    $curEventHasEndCmd = sizeof($mainEvent[$searchedValue]->getcmd_param()['end']) > 0;

                    $eventStart = new DateTime($event['start']);
                    $eventEnd = new DateTime($event['end']);
                    // Si on est en plein dans l'évènement trouvé => On prend la date de fin de l'évènement
                    if ($eventStart <= $now && $eventEnd > $now && $curEventHasEndCmd == true) {
                        $return = $event['end'];
                        break;
                    } else {
                        // Si on est entre l'évènement précédent et le courant => Prise en compte de la date de début du prochain évènement
                        if (($eventStart >= $now && $prevEventEnd < $now) || ($eventStart >= $now && $prevEventHasEndCmd == false)) {
                            $return = $event['start'];
                            break;
                        }
                    }
                    $prevEventHasEndCmd = $curEventHasEndCmd;
                    $prevEventEnd = $eventEnd;
                }
                if ($return === '') {
                    return '';
                }
                $return = __('Prochaine consigne', __FILE__) . " " . thermoAlternateView::getHumanDelai($return);

                if ($displayName) {
                    // Agenda préfixe parfois le nom avec du HTML. Les widgets et l’AJAX attendent du texte.
                    $title = trim(strip_tags(html_entity_decode($event['title'] ?? '', ENT_QUOTES | ENT_HTML5, 'UTF-8')));
                    if ($title !== '') {
                        $return .= ' (' . $title . ')';
                    }
                }
            } else {
                $return = "";
            }
        } catch (Exception $e) {
            $return = "";
        }

        return $return;
    }

    private static function getHumanDelai($date)
    {
        $return = "";
        $now = new DateTime();
        $dateRef = new DateTime($date);

        if ($dateRef->format('Y-m-d') === $now->format('Y-m-d')) {
            $return = __('à', __FILE__) . " " . $dateRef->format('H:i');
        } elseif ($dateRef->format('Y-m-d') === (clone $now)->modify('+1 day')->format('Y-m-d')) {
            $return = __('demain à', __FILE__) . " " . $dateRef->format('H:i');
        } else {
            $return = __('le', __FILE__) . " " . $dateRef->format('d/m') . " " . __('à', __FILE__) . " " . $dateRef->format('H:i');
        }

        return $return;
    }

    private static function getLinkCalendar($thermostat)
    {
        try {
            $plugin = plugin::byId('calendar');
            if (!is_object($plugin) || $plugin->isActive() != 1) {
                throw new Exception("Le plugin agenda n'est pas installé !");
            }
        } catch (Exception $e) {
            throw new Exception("Le plugin agenda n'est pas installé !");
        }
        if (!class_exists('calendar_event')) {
            throw new Exception("Le plugin agenda n'est pas installé !");
        }
        /////// reste à filtrer par agenda actifs.

        if ($thermostat != null) {
            $eventsInProgress = array();
            $eventsNotRunning = array();
            foreach ($thermostat->getCmd(null, 'modeAction', null, true) as $mode) {
                foreach (calendar_event::searchByCmd($mode->getId()) as $event) {
                    if ($event->getEqLogic()->getIsEnable() == 1) {
                        //if ($event->getCmd_param()["in_progress"] == 1)
                            $eventsInProgress[$event->getId()] = $event;
                        //else
                        //    $eventsNotRunning[$event->getId()] = $event;
                    }
                }
            }
        }

        $thermostat_cmd = $thermostat->getCmd(null, 'thermostat');
        if (is_object($thermostat_cmd)) {
            foreach (calendar_event::searchByCmd($thermostat_cmd->getId()) as $event) {
                if ($event->getEqLogic()->getIsEnable() == 1) {
                    //if ($event->getCmd_param()["in_progress"] == 1)
                        $eventsInProgress[$event->getId()] = $event;
                    //else
                    //    $eventsNotRunning[$event->getId()] = $event;
                }
            }
        }


        // Retourne les évènements en cours, sinon les autres (consigne entre deux évènements)
        return (sizeof($eventsInProgress) > 0 ? $eventsInProgress : $eventsNotRunning);
    }

    public static $_widgetPossibility = array('custom' => array(
        'visibility' => true,
        'displayName' => true,
        'optionalParameters' => false,
        'background-color' => true,
        'background-opacity' => true,
        'text-color' => true,
        'border-radius' => true,
        'border' => true,
    ));


    /*     * **********************Getteur Setteur*************************** */
}

class thermoAlternateViewCmd extends cmd
{
    /*     * *************************Attributs****************************** */


    /*     * ***********************Methode static*************************** */


    /*     * *********************Methode d'instance************************* */

    /*
     * Non obligatoire permet de demander de ne pas supprimer les commandes même si elles ne sont pas dans la nouvelle configuration de l'équipement envoyé en JS
      public function dontRemoveCmd() {
      return true;
      }
     */

    public function execute($_options = array())
    {
    }

    /*     * **********************Getteur Setteur*************************** */
}
