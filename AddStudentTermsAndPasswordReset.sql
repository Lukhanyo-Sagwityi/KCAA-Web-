BEGIN TRANSACTION;
ALTER TABLE [Students] ADD [PasswordResetCodeExpiresAt] datetime2 NULL;

ALTER TABLE [Students] ADD [PasswordResetCodeHash] nvarchar(max) NULL;

ALTER TABLE [Students] ADD [TermsAccepted] bit NOT NULL DEFAULT CAST(0 AS bit);

ALTER TABLE [Students] ADD [TermsAcceptedAt] datetime2 NULL;

ALTER TABLE [Students] ADD [TermsVersion] nvarchar(max) NULL;

INSERT INTO [__EFMigrationsHistory] ([MigrationId], [ProductVersion])
VALUES (N'20261002193227_AddStudentTermsAndPasswordReset', N'10.0.10');

COMMIT;
GO

