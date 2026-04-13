sap.ui.define([
	"sap/ui/model/json/JSONModel",
	"sap/ui/Device"
], function (JSONModel, Device) {
	"use strict";

	return {

		createDeviceModel: function () {
			var oModel = new JSONModel(Device);
			oModel.setDefaultBindingMode("OneWay");
			return oModel;
		},

		createFLPModel: function () {
			var fnGetUser = jQuery.sap.getObject("sap.ushell.Container.getUser"),
				bIsShareInJamActive = fnGetUser ? fnGetUser().isJamActive() : false,
				oModel = new JSONModel({
					isShareInJamActive: bIsShareInJamActive
				});
			oModel.setDefaultBindingMode("OneWay");
			return oModel;
		},

		createMenuModel: function () {},
		createWebTileModel: function () {},
		createOrdersModel: function () {},
		ticketsModel: function () {
			var aTickets = [{
				ticketNumber: "9000001",
				date: "24-03-2019"
			},{
				ticketNumber: "9000002",
				date: "25-03-2019"
			},{
				ticketNumber: "9000003",
				date: "26-03-2019"
			},{
				ticketNumber: "9000004",
				date: "27-03-2019"
			},{
				ticketNumber: "9000005",
				date: "28-03-2019"
			},{
				ticketNumber: "9000006",
				date: "29-03-2019"
			}];
			var oModel = new JSONModel(aTickets);
			oModel.setDefaultBindingMode("OneWay");
			return oModel;
		}
		


	};

});