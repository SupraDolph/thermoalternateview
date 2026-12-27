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


$("#table_cmd").sortable({
    axis: "y",
    cursor: "move",
    items: ".cmd",
    placeholder: "ui-state-highlight",
    tolerance: "intersect",
    forcePlaceholderSize: true
});
/*
 * Fonction pour l'ajout de commande, appellé automatiquement par plugin.thermoAlternateView
 */
function addCmdToTable(_cmd) {
    if (!isset(_cmd)) {
        var _cmd = {
            configuration: {}
        };
    }
    if (!isset(_cmd.configuration)) {
        _cmd.configuration = {};
    }
    var tr = '<tr class="cmd" data-cmd_id="' + init(_cmd.id) + '">';
    tr += '<td>';
    tr += '<span class="cmdAttr" data-l1key="id" style="display:none;"></span>';
    tr += '<input class="cmdAttr form-control input-sm" data-l1key="name" style="width : 140px;" placeholder="{{Nom}}">';
    tr += '</td>';
    tr += '<td>';
    tr += '<span class="type" type="' + init(_cmd.type) + '">' + jeedom.cmd.availableType() + '</span>';
    tr += '<span class="subType" subType="' + init(_cmd.subType) + '"></span>';
    tr += '</td>';
    tr += '<td>';
    if (is_numeric(_cmd.id)) {
        tr += '<a class="btn btn-default btn-xs cmdAction expertModeVisible" data-action="configure"><i class="fa fa-cogs"></i></a> ';
        tr += '<a class="btn btn-default btn-xs cmdAction" data-action="test"><i class="fa fa-rss"></i> {{Tester}}</a>';
    }
    tr += '<i class="fa fa-minus-circle pull-right cmdAction cursor" data-action="remove"></i>';
    tr += '</td>';
    tr += '</tr>';
    $('#table_cmd tbody').append(tr);
    $('#table_cmd tbody tr:last').setValues(_cmd, '.cmdAttr');
    if (isset(_cmd.type)) {
        $('#table_cmd tbody tr:last .cmdAttr[data-l1key=type]').value(init(_cmd.type));
    }
    jeedom.cmd.changeType($('#table_cmd tbody tr:last'), init(_cmd.subType));
}

// Les équipements créés avant le sélecteur n'ont pas toujours de clé template.
function tavSimpleOptions(template) {
    var row = document.getElementById('tavSimpleOptions');
    if (row) row.style.display = ['simplelight', 'simpledark'].indexOf(template) >= 0 ? '' : 'none';
}

function printEqLogic(equipment) {
    var select = document.querySelector('.eqLogicAttr[data-l2key="template"]');
    if (!select) return;
    var template = (equipment.configuration || {}).template || (equipment.id ? 'default' : 'halo');
    select.value = template;
    tavSimpleOptions(template);
    if (select.value) {
        $('#templatePreview').attr('src', 'plugins/thermoAlternateView/desktop/images/' + select.value + '.png').show();
    }
}

$(document).ready(function () {

    $(".color-default").each(function () {
        $(this).closest('.form-check-input').find('input[type=color]').css('visibility', $(this).is(':checked') ? 'hidden' : 'visible');
    });


    $(".color-default").change(function () {
        $(this).closest('.form-check-input').find('input[type=color]').css('visibility', $(this).is(':checked') ? 'hidden' : 'visible');

    });

    $("#thermoUnit").change(function () {
        
        if ($("#thermoUnit").val() === "") {
            $("#thermoUnit").val("°");
        }
    });

    $(".eqLogicAttr[data-l2key=isvisibleHygrometrie]").change(function () {
        $(this).closest('.form-group').next('.form-group').css('display', $(this).is(':checked') ? 'inherit' : 'none');
    });

    $(".eqLogicAttr[data-l2key=template]").change(function () {
        tavSimpleOptions(this.value);
        if ($(this).value() !== null ) {
            $("#templatePreview").attr('src', "/plugins/thermoAlternateView/desktop/images/" + $(this).value() + ".png");
            $("#templatePreview").show();
        }
    });

    $(".listEquipementInfo").click(function () {
        var el = $(this);
        var co2 = el.data('input') === 'cmdCo2';
        jeedom.cmd.getSelectModal({cmd: co2 ? {type: 'info', subType: 'numeric'} : {type: 'info'}}, function (result) {
          var calcul = el.closest('div').find('.eqLogicAttr[data-l1key=configuration][data-l2key=' + el.data('input') + ']');
          if (co2) calcul.val(result.human).trigger('change');
          else calcul.atCaret('insert', result.human);
        });
      });
});
