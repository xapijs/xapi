import fetchAdapter from "./fetchAdapter";

describe("fetchAdapter", () => {
  it("makes a fetch network request", async () => {
    fetchAdapter({
      url: "https://www.example.com",
      method: "POST",
      data: "foo",
      headers: {
        Authorization: "Basic ABCDEFG",
      },
    });

    expect(fetch).toHaveBeenCalledWith(
      "https://www.example.com",
      expect.objectContaining({
        method: "POST",
        body: "foo",
        headers: {
          Authorization: "Basic ABCDEFG",
        },
      })
    );
  });

  it("stringifies JSON data", async () => {
    fetchAdapter({
      url: "https://www.example.com",
      method: "POST",
      data: { foo: true },
      headers: {
        "Content-Type": "application/json",
      },
    });

    expect(fetch).toHaveBeenCalledWith(
      "https://www.example.com",
      expect.objectContaining({
        method: "POST",
        body: '{"foo":true}',
        headers: {
          "Content-Type": "application/json",
        },
      })
    );
  });

  it("stringifies JSON data when the Content-Type has parameters", async () => {
    (fetch as jest.MockedFn<typeof fetch>).mockClear();
    fetchAdapter({
      url: "https://www.example.com",
      method: "POST",
      data: { foo: true },
      headers: {
        "Content-Type": "application/json; charset=utf-8",
      },
    });

    expect(fetch).toHaveBeenLastCalledWith(
      "https://www.example.com",
      expect.objectContaining({
        method: "POST",
        body: '{"foo":true}',
        headers: {
          "Content-Type": "application/json; charset=utf-8",
        },
      })
    );
  });

  it("stringifies JSON data whatever the case of the Content-Type", async () => {
    (fetch as jest.MockedFn<typeof fetch>).mockClear();
    fetchAdapter({
      url: "https://www.example.com",
      method: "POST",
      data: { foo: true },
      headers: {
        "Content-Type": "Application/JSON",
      },
    });

    expect(fetch).toHaveBeenLastCalledWith(
      "https://www.example.com",
      expect.objectContaining({
        method: "POST",
        body: '{"foo":true}',
      })
    );
  });

  it("Returns a rejected promise with error message if an error is encountered", async () => {
    (fetch as jest.MockedFn<typeof fetch>).mockImplementationOnce(() =>
      Promise.resolve({
        text: () => Promise.resolve("i am error"),
        ok: false,
      } as Response)
    );

    const result = fetchAdapter({
      url: "https://www.example.com",
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    await expect(result).rejects.toThrow("i am error");
  });

  it("Parses fetch text as JSON", async () => {
    (fetch as jest.MockedFn<typeof fetch>).mockImplementationOnce(() =>
      Promise.resolve({
        text: () => Promise.resolve('{"foo": true}'),
        ok: true,
        headers: new Headers(),
      } as Response)
    );

    const result = fetchAdapter({
      url: "https://www.example.com",
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    });

    await expect(result).resolves.toEqual(
      expect.objectContaining({
        data: { foo: true },
      })
    );
  });

  it("Returns multipart responses as bytes", async () => {
    const bytes = new Uint8Array([0, 255, 13, 10]).buffer;
    (fetch as jest.MockedFn<typeof fetch>).mockImplementationOnce(() =>
      Promise.resolve({
        arrayBuffer: () => Promise.resolve(bytes),
        text: () => Promise.reject(new Error("text() should not be called")),
        ok: true,
        status: 200,
        headers: new Headers({
          "Content-Type": "multipart/mixed; boundary=abc",
        }),
      } as Response)
    );

    const result = await fetchAdapter({
      url: "https://www.example.com",
      method: "GET",
      headers: {},
      responseType: "arraybuffer",
    });

    expect(result.data).toBe(bytes);
    expect(result.headers["content-type"]).toEqual(
      "multipart/mixed; boundary=abc"
    );
  });
});
