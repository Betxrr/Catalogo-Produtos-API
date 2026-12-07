const assert = require('node:assert/strict');
const { after, before, test } = require('node:test');

process.env.USE_MOCK = 'true';
const { createApp } = require('../dist/app/app');
const { ProductRepository } = require('../dist/modules/products/product.repository');

let server;
let baseUrl;

before(async () => {
    server = createApp().listen(0, '127.0.0.1');
    await new Promise((resolve, reject) => {
        server.once('listening', resolve);
        server.once('error', reject);
    });
    baseUrl = `http://127.0.0.1:${server.address().port}/api`;
});

after(async () => {
    if (server) {
        await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
    }
});

test('CRUD shares products between English and Portuguese routes', async () => {
    const createdResponse = await fetch(`${baseUrl}/produtos`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ nome: ' Teclado ', preco: 350, categoria: ' Periféricos ', estoque: 15 })
    });
    assert.equal(createdResponse.status, 201);
    const created = await createdResponse.json();
    assert.deepEqual(created, {
        id: created.id, nome: 'Teclado', preco: 350, categoria: 'Periféricos', estoque: 15
    });
    assert.equal(typeof created.id, 'number');

    const getResponse = await fetch(`${baseUrl}/products/${created.id}`);
    assert.equal(getResponse.status, 200);
    assert.deepEqual(await getResponse.json(), {
        id: created.id, name: 'Teclado', price: 350, category: 'Periféricos', stock: 15
    });

    const updatedResponse = await fetch(`${baseUrl}/products/${created.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: 'Mouse', price: 80, category: 'Periféricos', stock: 0 })
    });
    assert.equal(updatedResponse.status, 200);
    assert.equal((await updatedResponse.json()).name, 'Mouse');

    const listResponse = await fetch(`${baseUrl}/produtos`);
    assert.equal(listResponse.status, 200);
    assert.ok((await listResponse.json()).some((product) => product.id === created.id && product.nome === 'Mouse'));

    const deleteResponse = await fetch(`${baseUrl}/products/${created.id}`, { method: 'DELETE' });
    assert.equal(deleteResponse.status, 204);
    assert.equal(await deleteResponse.text(), '');
    const missingResponse = await fetch(`${baseUrl}/produtos/${created.id}`);
    assert.equal(missingResponse.status, 404);
    assert.deepEqual(await missingResponse.json(), { mensagem: 'Produto não encontrado.' });
});

test('invalid input and missing IDs return the expected status and error field', async () => {
    for (const [path, body, field] of [
        ['/products', {}, 'error'],
        ['/products', { name: 'A', price: 0, category: 'B', stock: 1 }, 'error'],
        ['/products', { name: 'A', price: 1, category: '', stock: 1 }, 'error'],
        ['/produtos', { nome: 'A', preco: 1, categoria: 'B', estoque: -1 }, 'mensagem'],
        ['/produtos', [], 'mensagem']
    ]) {
        const response = await fetch(`${baseUrl}${path}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(body)
        });
        assert.equal(response.status, 400);
        assert.equal(typeof (await response.json())[field], 'string');
    }

    const noBody = await fetch(`${baseUrl}/products`, { method: 'POST' });
    assert.equal(noBody.status, 400);
    const invalidId = await fetch(`${baseUrl}/produtos/abc`);
    assert.equal(invalidId.status, 400);
    assert.equal(typeof (await invalidId.json()).mensagem, 'string');
    const missing = await fetch(`${baseUrl}/products/99999`, { method: 'DELETE' });
    assert.equal(missing.status, 404);
});

test('repository failures are reported as server errors, not validation errors', async () => {
    const original = ProductRepository.prototype.findById;
    ProductRepository.prototype.findById = async () => {
        throw new Error('Produto não encontrado.');
    };
    try {
        const response = await fetch(`${baseUrl}/products/1`);
        assert.equal(response.status, 500);
        assert.deepEqual(await response.json(), { error: 'Erro interno ao buscar produto.' });
    } finally {
        ProductRepository.prototype.findById = original;
    }
});
