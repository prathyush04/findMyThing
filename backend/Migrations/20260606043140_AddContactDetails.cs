using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace FindMyThing.Api.Migrations
{
    /// <inheritdoc />
    public partial class AddContactDetails : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<string>(
                name: "Address",
                table: "ClaimRequests",
                type: "TEXT",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "Email",
                table: "ClaimRequests",
                type: "TEXT",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "FullName",
                table: "ClaimRequests",
                type: "TEXT",
                nullable: false,
                defaultValue: "");

            migrationBuilder.AddColumn<string>(
                name: "PhoneNumber",
                table: "ClaimRequests",
                type: "TEXT",
                nullable: false,
                defaultValue: "");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Address",
                table: "ClaimRequests");

            migrationBuilder.DropColumn(
                name: "Email",
                table: "ClaimRequests");

            migrationBuilder.DropColumn(
                name: "FullName",
                table: "ClaimRequests");

            migrationBuilder.DropColumn(
                name: "PhoneNumber",
                table: "ClaimRequests");
        }
    }
}
