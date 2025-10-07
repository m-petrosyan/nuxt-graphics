import {faker} from '@faker-js/faker';

export default defineEventHandler(() => {
    faker.seed(30);
    const data: any[] = [];
    const categories = ['Электроника', 'Одежда', 'Книги'];
    const today = new Date();

    for (let i = 0; i < 30; i++) {
        const date = new Date(today);
        date.setDate(today.getDate() - (29 - i));
        const dateStr = date.toISOString().split('T')[0];

        const amount = faker.number.int({min: 500, max: 2000});
        const category = faker.helpers.arrayElement(categories);
        const user = {id: faker.number.int({min: 1, max: 5}), name: faker.person.fullName()};

        data.push({date: dateStr, amount, category, user: user});
    }

    data.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    return data;
});
