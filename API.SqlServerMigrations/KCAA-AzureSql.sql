IF OBJECT_ID(N'[__EFMigrationsHistory]') IS NULL
BEGIN
    CREATE TABLE [__EFMigrationsHistory] (
        [MigrationId] nvarchar(150) NOT NULL,
        [ProductVersion] nvarchar(32) NOT NULL,
        CONSTRAINT [PK___EFMigrationsHistory] PRIMARY KEY ([MigrationId])
    );
END;
GO

BEGIN TRANSACTION;
CREATE TABLE [Hotspots] (
    [HotspotId] int NOT NULL IDENTITY,
    [Title] nvarchar(max) NOT NULL,
    [Description] nvarchar(max) NOT NULL,
    [Latitude] decimal(9,6) NOT NULL,
    [Longitude] decimal(9,6) NOT NULL,
    [RiskLevel] nvarchar(max) NOT NULL,
    [GeofenceRadiusMeters] float NOT NULL,
    [IsActive] bit NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_Hotspots] PRIMARY KEY ([HotspotId])
);

CREATE TABLE [SecurityOfficers] (
    [SecurityOfficerId] int NOT NULL IDENTITY,
    [FullName] nvarchar(max) NOT NULL,
    [Email] nvarchar(max) NOT NULL,
    [PasswordHash] nvarchar(max) NOT NULL,
    [Role] nvarchar(max) NOT NULL,
    [IsActive] bit NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_SecurityOfficers] PRIMARY KEY ([SecurityOfficerId])
);

CREATE TABLE [Students] (
    [StudentId] int NOT NULL IDENTITY,
    [StudentNumber] nvarchar(max) NOT NULL,
    [FirstName] nvarchar(max) NOT NULL,
    [Surname] nvarchar(max) NOT NULL,
    [StudentEmail] nvarchar(max) NOT NULL,
    [IdNumber] nvarchar(max) NOT NULL,
    [ResidenceLocation] nvarchar(max) NOT NULL,
    [PasswordHash] nvarchar(max) NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    [IsActive] bit NOT NULL,
    CONSTRAINT [PK_Students] PRIMARY KEY ([StudentId])
);

CREATE TABLE [DigitalReports] (
    [DigitalReportId] int NOT NULL IDENTITY,
    [CaseNumber] nvarchar(450) NOT NULL,
    [ReporterFullName] nvarchar(max) NOT NULL,
    [ReporterEmail] nvarchar(max) NOT NULL,
    [ReporterPhone] nvarchar(max) NOT NULL,
    [IncidentType] nvarchar(max) NOT NULL,
    [Title] nvarchar(max) NOT NULL,
    [Description] nvarchar(max) NOT NULL,
    [IncidentLocation] nvarchar(max) NOT NULL,
    [EvidenceFilePath] nvarchar(max) NULL,
    [CaseStatus] nvarchar(max) NOT NULL,
    [AssignedOfficerId] int NULL,
    [CreatedAt] datetime2 NOT NULL,
    [UpdatedAt] datetime2 NULL,
    CONSTRAINT [PK_DigitalReports] PRIMARY KEY ([DigitalReportId]),
    CONSTRAINT [FK_DigitalReports_SecurityOfficers_AssignedOfficerId] FOREIGN KEY ([AssignedOfficerId]) REFERENCES [SecurityOfficers] ([SecurityOfficerId])
);

CREATE TABLE [PanicAlerts] (
    [PanicAlertId] int NOT NULL IDENTITY,
    [StudentId] int NOT NULL,
    [Latitude] decimal(9,6) NULL,
    [Longitude] decimal(9,6) NULL,
    [TriggerMethod] nvarchar(max) NOT NULL,
    [AlertStatus] nvarchar(max) NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_PanicAlerts] PRIMARY KEY ([PanicAlertId]),
    CONSTRAINT [FK_PanicAlerts_Students_StudentId] FOREIGN KEY ([StudentId]) REFERENCES [Students] ([StudentId]) ON DELETE CASCADE
);

CREATE TABLE [InvestigationNotes] (
    [InvestigationNoteId] int NOT NULL IDENTITY,
    [DigitalReportId] int NOT NULL,
    [SecurityOfficerId] int NOT NULL,
    [NoteText] nvarchar(max) NOT NULL,
    [CreatedAt] datetime2 NOT NULL,
    CONSTRAINT [PK_InvestigationNotes] PRIMARY KEY ([InvestigationNoteId]),
    CONSTRAINT [FK_InvestigationNotes_DigitalReports_DigitalReportId] FOREIGN KEY ([DigitalReportId]) REFERENCES [DigitalReports] ([DigitalReportId]) ON DELETE CASCADE,
    CONSTRAINT [FK_InvestigationNotes_SecurityOfficers_SecurityOfficerId] FOREIGN KEY ([SecurityOfficerId]) REFERENCES [SecurityOfficers] ([SecurityOfficerId]) ON DELETE CASCADE
);

CREATE INDEX [IX_DigitalReports_AssignedOfficerId] ON [DigitalReports] ([AssignedOfficerId]);

CREATE UNIQUE INDEX [IX_DigitalReports_CaseNumber] ON [DigitalReports] ([CaseNumber]);

CREATE INDEX [IX_InvestigationNotes_DigitalReportId] ON [InvestigationNotes] ([DigitalReportId]);

CREATE INDEX [IX_InvestigationNotes_SecurityOfficerId] ON [InvestigationNotes] ([SecurityOfficerId]);

CREATE INDEX [IX_PanicAlerts_StudentId] ON [PanicAlerts] ([StudentId]);

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20260930040136_InitialCreateSqlServer', N'10.0.10');

COMMIT;
GO

