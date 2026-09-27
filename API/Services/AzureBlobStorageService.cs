using Azure.Storage.Blobs;
using Azure.Storage.Blobs.Models;

namespace API.Services
{
    public class AzureBlobStorageService
    {
        private readonly BlobContainerClient
            _containerClient;

        public AzureBlobStorageService(
            BlobContainerClient containerClient)
        {
            _containerClient = containerClient;
        }

        public async Task<string> UploadEvidenceAsync(
            IFormFile evidenceFile)
        {
            var extension = Path
                .GetExtension(evidenceFile.FileName)
                .ToLowerInvariant();

            var blobName =
                $"{Guid.NewGuid()}{extension}";

            var contentType =
                GetEvidenceContentType(extension);

            var blobClient =
                _containerClient.GetBlobClient(
                    blobName
                );

            await using var stream =
                evidenceFile.OpenReadStream();

            var uploadOptions =
                new BlobUploadOptions
                {
                    HttpHeaders =
                        new BlobHttpHeaders
                        {
                            ContentType =
                                contentType
                        }
                };

            await blobClient.UploadAsync(
                stream,
                uploadOptions
            );

            return blobName;
        }

        public async Task<
            BlobDownloadStreamingResult?>
            DownloadEvidenceAsync(
                string blobName)
        {
            var blobClient =
                _containerClient.GetBlobClient(
                    blobName
                );

            var exists =
                await blobClient.ExistsAsync();

            if (!exists.Value)
            {
                return null;
            }

            var response =
                await blobClient
                    .DownloadStreamingAsync();

            return response.Value;
        }

        public async Task DeleteEvidenceAsync(
            string blobName)
        {
            var blobClient =
                _containerClient.GetBlobClient(
                    blobName
                );

            await blobClient
                .DeleteIfExistsAsync();
        }

        private static string
            GetEvidenceContentType(
                string extension)
        {
            return extension switch
            {
                ".jpg" =>"image/jpeg",

                ".jpeg" =>"image/jpeg",

                ".png" =>"image/png",

                ".mp4" =>
                    "video/mp4",

                ".mov" =>
                    "video/quicktime",

                ".pdf" =>
                    "application/pdf",

                _ =>
                    "application/octet-stream"
            };
        }
    }
}