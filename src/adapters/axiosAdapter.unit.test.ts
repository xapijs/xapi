import axios from "axios";
import axiosAdapter from "./axiosAdapter";
import { isEdgeRuntime, testIf } from "../../test/jestUtils";

describe("axiosAdapter", () => {
  testIf(!isEdgeRuntime())("makes an axios network request", async () => {
    axiosAdapter({
      url: "https://www.example.com",
      method: "POST",
      data: "foo",
      headers: {
        Authorization: "Basic ABCDEFG",
      },
    });

    expect(axios.request).toHaveBeenCalledWith(
      expect.objectContaining({
        url: "https://www.example.com",
        method: "POST",
        data: "foo",
        headers: {
          Authorization: "Basic ABCDEFG",
        },
      })
    );
  });

  testIf(!isEdgeRuntime())(
    "requests bytes and decodes non-multipart responses",
    async () => {
      (axios.request as jest.Mock).mockResolvedValueOnce({
        data: new TextEncoder().encode('{"foo":true}').buffer,
        headers: { "content-type": "application/json" },
        status: 200,
      });

      const result = await axiosAdapter({
        url: "https://www.example.com",
        method: "GET",
        headers: {},
        responseType: "arraybuffer",
      });

      expect(axios.request).toHaveBeenLastCalledWith(
        expect.objectContaining({ responseType: "arraybuffer" })
      );
      expect(result.data).toEqual({ foo: true });
    }
  );

  testIf(!isEdgeRuntime())(
    "preserves only the bytes inside a document view",
    async () => {
      const data = new Uint8Array([7, 0x89, 0xff, 0x00, 6]).subarray(1, 4);
      (axios.request as jest.Mock).mockResolvedValueOnce({
        data,
        headers: { "content-type": "image/png" },
        status: 200,
      });
      const response = await axiosAdapter({
        url: "https://www.example.com",
        method: "GET",
        headers: {},
        binaryDocument: true,
      });
      expect(axios.request).toHaveBeenLastCalledWith(
        expect.objectContaining({ responseType: "arraybuffer" })
      );
      expect(response.data).toBeInstanceOf(ArrayBuffer);
      expect([...new Uint8Array(response.data)]).toEqual([0x89, 0xff, 0x00]);
    }
  );

  testIf(!isEdgeRuntime())("returns multipart responses as bytes", async () => {
    const bytes = new Uint8Array([0, 255, 13, 10]).buffer;
    (axios.request as jest.Mock).mockResolvedValueOnce({
      data: bytes,
      headers: { "content-type": "multipart/mixed; boundary=abc" },
      status: 200,
    });

    const result = await axiosAdapter({
      url: "https://www.example.com",
      method: "GET",
      headers: {},
      responseType: "arraybuffer",
    });

    expect(result.data).toBe(bytes);
  });

  testIf(!isEdgeRuntime())(
    "decodes non-JSON responses as text when bytes were requested",
    async () => {
      (axios.request as jest.Mock).mockResolvedValueOnce({
        data: new TextEncoder().encode("plain text").buffer,
        headers: {},
        status: 200,
      });

      const result = await axiosAdapter({
        url: "https://www.example.com",
        method: "GET",
        headers: {},
        responseType: "arraybuffer",
      });

      expect(result.data).toEqual("plain text");
    }
  );
});
