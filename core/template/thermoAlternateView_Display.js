function initialize(parametres, template) {
    var incrementTemperature = 0.5;

    //Gestion des fichiers SVG (pour IE)
    svg4everybody();

    if (template === undefined) {
        template = "";
    } else {
        template = template.capitalize();
    }

    switch (template) {
        case "Dark":
            initialize_Dark_Template(parametres, template);
            break;
        case "Darkatmo":
            initialize_Default_Template(parametres, template);
            break;
        case "Simplelight":
        case "Simpledark":
            incrementTemperature = 1;
            initialize_Simple_Template(parametres, template);
            break;
        default:
            initialize_Default_Template(parametres, "");
            break;
    }

    //Position des boutons mode
    $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-switch-off, .eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-switch-on").off('click.thermoAlternateView').on('click.thermoAlternateView', function() {
        var cmdId = $(this).find(".thermo" + template + "-mode-switch").attr("data-cmd_id");
        if (cmdId != undefined) {
            jeedom.cmd.execute({
                id: cmdId
            });
        }
    });

    //Statistiques
    $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-statistics").off('click.thermoAlternateView').on('click.thermoAlternateView', function() {
        $('#md_modal').dialog({ title: "Statistiques" });
        $("#md_modal").load(parametres.statisticsUrl + '&ajax=1', function() {
            $("#md_modal .bs-sidebar").parent().hide();
            $("#md_modal #div_object").parent().removeClass("col-lg-10").addClass("col-lg-12");
        }).dialog('open');
    });

    //Plus / Moins
    $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-button").off('click.thermoAlternateView').on('click.thermoAlternateView', function() {
        var cmdId = $(this).attr("data-cmd_id");
        var consigne = $(this).attr("data-cmd_val");

        if ($(this).hasClass("thermo" + template + "-button-plus")) {
            var $self = $(this);
            consigne = parseFloat(consigne) + incrementTemperature;

            jeedom.cmd.execute({
                id: cmdId,
                value: {
                    slider: consigne
                }
            });
        } else {
            if ($(this).hasClass("thermo" + template + "-button-moins")) {
                var $self = $(this);
                consigne = parseFloat(consigne) - incrementTemperature;

                jeedom.cmd.execute({
                    id: cmdId,
                    value: {
                        slider: consigne
                    }
                });
            } else {
                jeedom.cmd.execute({
                    id: cmdId
                });
            }
        }

    });

    setTimeout(() => {
        $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] use").css("visibility", "visible");
    }, 50);
}

function bindCmdUpdate(parametres, handler) {
    var eventName = 'cmd::update.thermoAlternateView' + String(parametres.uid).replace(/[^A-Za-z0-9]/g, '_');
    var co2 = $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .tav-co2");
    $('body').off(eventName).on(eventName, function(event, options) {
        if (co2.length) {
            $(options || event.originalEvent.detail).each(function() {
                if (String(this.cmd_id) !== co2.attr('data-cmd_id')) return;
                var ppm = this.value == null || String(this.value).trim() === "" ? NaN : Number(this.value);
                co2.find('b').text(isFinite(ppm) && ppm >= 0 ? Math.round(ppm) : '—');
            });
        }
        handler.call(this, event, options);
    });
}

function toggleSwitchMode(switchElement, uid, template) {

    //Le switch sur ON passe à OFF
    $(".eqLogic[data-eqlogic_uid=" + uid + "] .thermo" + template + "-switch-on").each(function() {
        $(this).removeClass("thermo" + template + "-switch-on");
        $(this).addClass("thermo" + template + "-switch-off");
        $(this).find(".thermo" + template + "-mode-switch use").attr("xlink:href", "plugins/thermoAlternateView/desktop/images/images.svg#shape-switch-off");
        $(this).find(".thermo" + template + "-mode-label").removeClass("thermo" + template + "-mode-label-on");
    });

    //On bascule le switch cliqué sur ON
    var $parentSwitch = $(switchElement).closest(".thermo" + template + "-switch-off");
    $parentSwitch.removeClass("thermo" + template + "-switch-off");
    $parentSwitch.addClass("thermo" + template + "-switch-on");
    $(switchElement).find("use").attr("xlink:href", "plugins/thermoAlternateView/desktop/images/images.svg#shape-switch-on");
    $(switchElement).prevAll(".thermo" + template + "-mode-label").addClass("thermo" + template + "-mode-label-on");
}

function initialize_Default_Template(parametres, template) {

    if (!$("script[src='plugins/thermoAlternateView/3rparty/jquery.fittext.js']").length) {
        $('<script type="text/javascript" src="plugins/thermoAlternateView/3rparty/jquery.fittext.js"><//script>').appendTo("head");
    }

    if (!$("link[href='plugins/thermoAlternateView/desktop/css/thermoAlternateView" + (template.length > 0 ? "_" + template.toLowerCase() : "") + ".css']").length) {
        $('<link rel="stylesheet" type="text/css" href="plugins/thermoAlternateView/desktop/css/thermoAlternateView' + (template.length > 0 ? "_" + template.toLowerCase() : "") + '.css">').appendTo("head");
    }

    //Mise à jour des valeurs
    bindCmdUpdate(parametres, function(_event, _options) {
        //Jeedom <4.4 _options est passé en paramètre
        //Jeedom >4.4 _event.originalEvent.detail
        if (_options === undefined) {
            _options = _event.originalEvent.detail;
        }
        $(_options).each(function() {
            this.cmd_id = this.cmd_id.toString()
            switch (this.cmd_id) {
                case parametres.tempInterieureId:
                    var $domElement = $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-temperature").children();
                    $domElement.text("");

                    this.value.toString().split(/\./).forEach(function(elem) {
                        $domElement.first().text(elem);
                        $domElement = $domElement.next("span").first();
                    });
                    break;

                case parametres.tempExterieureId:
                    var $domElement = $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-temperature-ext");
                    $domElement.text(this.value);
                    break;

                case parametres.hygrometrieId:
                    var $domElement = $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-hygrometrie");
                    $domElement.text(this.value);
                    break;

                case parametres.puissanceId:
                    var $domElement = $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-puissance");
                    $domElement.text(this.value);
                    break;

                case parametres.consigneId:
                    var $domElement = $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-consigne").children();
                    $domElement.text("");

                    this.value.toString().split(/\./).forEach(function(elem) {
                        $domElement.first().text(elem);
                        $domElement = $domElement.next("span").first();
                    });

                    $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-button-plus, .eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-button-moins").attr("data-cmd_val", this.value);

                    //Prochaine consigne
                    setNextEventCalendar(parametres.eqLogicId, $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-next-consigne"));
                    break;

                case parametres.statutId:
                    var $domElement = $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-mode-icon");

                    switch (this.value) {
                        case "Chauffage":
                            $domElement.find("use").attr("xlink:href", "plugins/thermoAlternateView/desktop/images/images.svg#shape-icon-flame");
                            $domElement.css("fill", parametres.flameColor);
                            break;

                        case "Suspendu":
                            $domElement.find("use").attr("xlink:href", "plugins/thermoAlternateView/desktop/images/images.svg#shape-icon-wait");
                            $domElement.css("fill", parametres.waitColor);
                            break;

                        case "Climatisation":
                            $domElement.find("use").attr("xlink:href", "plugins/thermoAlternateView/desktop/images/images.svg#shape-icon-fan");
                            $domElement.css("fill", parametres.fanColor);
                            break;

                        default:
                            $domElement.find("use").attr("xlink:href", "");
                    }
                    break;

                case parametres.lockId:
                    var $lockIcon = $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-lock-icon");
                    var lockId1 = $lockIcon.attr("data-cmd_id");
                    var lockId2 = $lockIcon.attr("data-cmd_id2");

                    $lockIcon.attr("data-cmd_id", lockId2);
                    $lockIcon.attr("data-cmd_id2", lockId1);
                    if (this.value === 1) {
                        $lockIcon.find("use").attr("xlink:href", "plugins/thermoAlternateView/desktop/images/images.svg#shape-lock-on");
                        $lockIcon.css("fill", parametres.lockColor);
                    } else {
                        $lockIcon.find("use").attr("xlink:href", "plugins/thermoAlternateView/desktop/images/images.svg#shape-lock-off");
                        $lockIcon.css("fill", "");
                    }
                    break;

                case parametres.modeId:
                    var escapeMode = this.value.toLowerCase().replace(/ /g, "");
                    var $cmdMode = $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] [data-mode=" + escapeMode + "]").nextAll(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-mode-switch");
                    toggleSwitchMode($cmdMode, parametres.uid, template);
                    break;
            }

        });


    });

    setTimeout(() => {
        fitTextTemp(template);
    }, 300);

}

function initialize_Simple_Template(parametres, template) {

    if (!$("link[href='plugins/thermoAlternateView/desktop/css/thermoAlternateView" + (template.length > 0 ? "_" + template.toLowerCase() : "") + ".css']").length) {
        $('<link rel="stylesheet" type="text/css" href="plugins/thermoAlternateView/desktop/css/thermoAlternateView' + (template.length > 0 ? "_" + template.toLowerCase() : "") + '.css">').appendTo("head");
    }

    var back = $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-back");
    function fitRoomReading() {
        var face = back.find('.thermo' + template + '-main-temperature');
        var length = face.find('.thermo' + template + '-consigne > span').first().text().trim().length;
        face.css('--tav-reading-size', Math.min(42, 138 / (length + 1)) + 'cqw');
    }
    fitRoomReading();
    var roomFirst = parametres.roomFirst || parametres.off;
    function restoreFace() {
        clearTimeout(back.data('tavTimer'));
        selectConsigneTemperature(roomFirst, back);
    }
    restoreFace();
    back.off('click.thermoAlternateView').on('click.thermoAlternateView', function() {
        clearTimeout(back.data('tavTimer'));
        var showRoom = !back.hasClass('animation180');
        selectConsigneTemperature(showRoom, back);
        if (showRoom !== roomFirst) back.data('tavTimer', setTimeout(restoreFace, 5000));
    });

    //Consigne supérieure et inférieure (labels)
    var domElemOder = $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-consigne > span").first();
    setUpDownRef(parametres, template, domElemOder);

    //Mise à jour des valeurs
    bindCmdUpdate(parametres, function(_event, _options) {
        //Jeedom <4.4 _options est passé en paramètre
        //Jeedom >4.4 _event.originalEvent.detail
        if (_options === undefined) {
            _options = _event.originalEvent.detail;
        }
        $(_options).each(function() {
            this.cmd_id = this.cmd_id.toString()
            switch (this.cmd_id) {
                case parametres.tempInterieureId:
                    var $domElement = $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-main-temperature .thermo" + template + "-consigne").children().first();
                    $domElement.text(this.value);
                    fitRoomReading();
                    break;

                case parametres.tempExterieureId:
                    var $domElement = $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-temperature-ext");
                    $domElement.text(this.value);
                    break;

                case parametres.hygrometrieId:
                    var $domElement = $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-hygrometrie");
                    $domElement.text(this.value);
                    break;

                case parametres.puissanceId:
                    var $domElement = $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-puissance");
                    $domElement.text(this.value);
                    break;

                case parametres.orderId:
                case parametres.consigneId:
                    var $domElement = $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-consigne > span").first();
                    //Consigne
                    $domElement.text(this.value);
                    setUpDownRef(parametres, template, $domElement);

                    /*$domElement = $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-consigne-m1 > span").first();
                    //Consigne -1
                    $domElement.text(this.value - 1);
                    $domElement = $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-consigne-p1 > span").first();
                    //Consigne +1
                    $domElement.text(this.value + 1);*/

                    //Boutons +/-
                    $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-button-plus, .eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-button-moins").attr("data-cmd_val", this.value);

                    //Prochaine consigne
                    setNextEventCalendar(parametres.eqLogicId, $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-next-consigne"));
                    break;

                case parametres.statutId:
                    switch (this.value) {
                        case "Heating":
                        case "Chauffage":
                            $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-back").each(function() {
                                $(this).css("border-color", parametres.flameColor);
                                $(this).css("box-shadow", "-1px 0px 10px 0px " + parametres.flameColor + " inset");
                            });
                            break;

                        case "Suspended":
                        case "Suspendu":
                            $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-back").each(function() {
                                $(this).css("border-color", parametres.waitColor);
                                $(this).css("box-shadow", "-1px 0px 10px 0px " + parametres.waitColor + " inset");
                            });
                            break;

                        case "Air conditioning":
                        case "Climatisation":
                            $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-back").each(function() {
                                $(this).css("border-color", parametres.fanColor);
                                $(this).css("box-shadow", "-1px 0px 10px 0px " + parametres.fanColor + " inset");
                            });
                            break;

                        default:
                            $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-back").css("border-color", "#2D2D2D");
                            $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-back").each(function() {
                                $(this).css("border-color", "");
                                $(this).css("box-shadow", "");
                            });
                    }
                    break;

                case parametres.lockId:
                    var $lockIcon = $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-lock-icon");
                    var lockId1 = $lockIcon.attr("data-cmd_id");
                    var lockId2 = $lockIcon.attr("data-cmd_id2");

                    $lockIcon.attr("data-cmd_id", lockId2);
                    $lockIcon.attr("data-cmd_id2", lockId1);
                    if (this.value === 1) {
                        $lockIcon.find("use").attr("xlink:href", "plugins/thermoAlternateView/desktop/images/images.svg#shape-lock-on");
                        $lockIcon.css("fill", parametres.lockColor);
                    } else {
                        $lockIcon.find("use").attr("xlink:href", "plugins/thermoAlternateView/desktop/images/images.svg#shape-lock-off");
                        $lockIcon.css("fill", "");
                    }
                    break;

                case parametres.modeId:
                    var escapeMode = this.value.toLowerCase().replace(/ /g, "");
                    var $cmdMode = $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] [data-mode=" + escapeMode + "]").nextAll(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-mode-switch");
                    toggleSwitchMode($cmdMode, parametres.uid, template);

                    roomFirst = parametres.roomFirst || escapeMode === 'off';
                    restoreFace();
                    break;
            }

        });


    });

}

function initialize_Dark_Template(parametres, template) {

    if (!$("link[href='plugins/thermoAlternateView/desktop/css/thermoAlternateView_" + template.toLowerCase() + ".css']").length) {
        $('<link rel="stylesheet" type="text/css" href="plugins/thermoAlternateView/desktop/css/thermoAlternateView_' + template.toLowerCase() + '.css">').appendTo("head");
    }

    //Ajout des labels sur les modes
    if (parametres.mobile !== true) {
        $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-mode-label").each(function() {
            $(this).after($('<span>').text($(this).attr('data-mode-humanname').capitalize()));
        });
    }

    //Mise à jour des valeurs
    bindCmdUpdate(parametres, function(_event, _options) {
        //Jeedom <4.4 _options est passé en paramètre
        //Jeedom >4.4 _event.originalEvent.detail
        if (_options === undefined) {
            _options = _event.originalEvent.detail;
        }
        $(_options).each(function() {
            this.cmd_id = this.cmd_id.toString()
            switch (this.cmd_id) {

                case parametres.tempInterieureId:
                    var $domElement = $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-temperature");
                    $domElement.text(this.value);
                    break;

                case parametres.tempExterieureId:
                    var $domElement = $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-temperature-ext");
                    $domElement.text(this.value);
                    break;

                case parametres.hygrometrieId:
                    var $domElement = $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-hygrometrie");
                    $domElement.text(this.value);
                    break;

                case parametres.puissanceId:
                    var $domElement = $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-puissance");
                    $domElement.text(this.value);
                    break;

                case parametres.consigneId:
                    var $domElement = $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-consigne > span").first();
                    //Consigne
                    $domElement.text(this.value);

                    //Boutons +/-
                    $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-button-plus, .eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-button-moins").attr("data-cmd_val", this.value);

                    //Prochaine consigne
                    setNextEventCalendar(parametres.eqLogicId, $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-next-consigne"));
                    break;

                case parametres.statutId:
                    var $domElement = $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-mode-icon");

                    switch (this.value) {
                        case "Chauffage":
                            $domElement.find("use").attr("xlink:href", "plugins/thermoAlternateView/desktop/images/images.svg#shape-icon-flame");
                            $domElement.css("fill", parametres.flameColor);
                            break;

                        case "Suspendu":
                            $domElement.find("use").attr("xlink:href", "plugins/thermoAlternateView/desktop/images/images.svg#shape-icon-wait");
                            $domElement.css("fill", parametres.waitColor);
                            break;

                        case "Climatisation":
                            $domElement.find("use").attr("xlink:href", "plugins/thermoAlternateView/desktop/images/images.svg#shape-icon-fan");
                            $domElement.css("fill", parametres.fanColor);
                            break;


                        default:
                            $domElement.find("use").attr("xlink:href", "");
                    }
                    break;

                case parametres.lockId:
                    var $lockIcon = $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-lock-icon");
                    var lockId1 = $lockIcon.attr("data-cmd_id");
                    var lockId2 = $lockIcon.attr("data-cmd_id2");

                    $lockIcon.attr("data-cmd_id", lockId2);
                    $lockIcon.attr("data-cmd_id2", lockId1);
                    if (this.value === 1) {
                        $lockIcon.find("use").attr("xlink:href", "plugins/thermoAlternateView/desktop/images/images.svg#shape-lock-on");
                        $lockIcon.css("fill", parametres.lockColor);
                    } else {
                        $lockIcon.find("use").attr("xlink:href", "plugins/thermoAlternateView/desktop/images/images.svg#shape-lock-off");
                        $lockIcon.css("fill", "");
                    }

                    break;

                case parametres.modeId:
                    var escapeMode = this.value.toLowerCase().replace(/ /g, "");
                    var $cmdMode = $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] [data-mode=" + escapeMode + "]").nextAll(".thermo" + template + "-mode-switch");
                    toggleSwitchMode($cmdMode, parametres.uid, template);
                    break;
            }

        });


    });

}

function selectConsigneTemperature(showRoom, back) {
    let consigne = back.find('[class*="-main-consigne"]');
    let temperature = back.find('[class*="-main-temperature"]');

    if (showRoom) {
        if (!consigne.hasClass("d-none")) {
            consigne.addClass("d-none")
            temperature.removeClass("d-none");
            back.addClass("animation180")
            back.removeClass("animation180Back")
        }
    } else {
        if (!temperature.hasClass("d-none")) {
            temperature.addClass("d-none")
            consigne.removeClass("d-none");
            back.addClass("animation180Back")
            back.removeClass("animation180")
        }
    }
}

function setUpDownRef(parametres, template, reference) {
    //Consigne -1
    $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-consigne-m1 > span").first().text((parseFloat(reference.text()) - 1).round(1));
    //Consigne +1
    $(".eqLogic[data-eqlogic_uid=" + parametres.uid + "] .thermo" + template + "-consigne-p1 > span").first().text((parseFloat(reference.text()) + 1).round(1));
}

function fitTextTemp(template) {

    //Taille du texte
    $(".thermo" + template + "-temperature").fitText(0.165);
    $(".thermo" + template + "-consigne").fitText(0.165);
    //$(".thermo" + template + "-temperature-ext").fitText(0.165);
}

String.prototype.capitalize = function() {
    return this.charAt(0).toUpperCase() + this.slice(1);
}

Number.prototype.round = function(p) {
    p = p || 10;
    return parseFloat(this.toFixed(p));
};

// Récupère l'heure de la prochaine consigne
function setNextEventCalendar(eqLogicId, $domElement) {
    if ($domElement.css('display') != "none") {
        $.ajax({
            type: "POST",
            url: "plugins/thermoAlternateView/core/ajax/thermoAlternateView.ajax.php",
            data: {
                action: "getNextEventCalendar",
                eqLogic_id: eqLogicId
            },
            dataType: 'json',
            success: function(data) {
                if (data.state === 'ok') {
                    $domElement.text(data.result);
                }
            }
        });
    }
}
