begin;

create extension if not exists pgtap with schema extensions;

select plan(5);

select ok(
  public.is_african_timezone('Africa/Accra'),
  'Africa/Accra is an African timezone'
);

select ok(
  public.is_african_timezone('Indian/Mauritius'),
  'Indian/Mauritius is an African timezone'
);

select ok(
  not public.is_african_timezone('America/New_York'),
  'America/New_York is not an African timezone'
);

insert into public.members (
  id,
  first_name,
  last_name,
  phone_number,
  country_residence,
  email,
  membership_type_id,
  is_active
) values (
  '33333333-3333-3333-3333-333333333333'::uuid,
  'Ama',
  'Mensah',
  '+2335550100',
  'Ghana',
  'africa-free@test.adna.org',
  'd8e37c51-aee6-4f6b-82be-b4bf613cf3ad'::uuid,
  false
);

select is(
  (
    public.complete_complimentary_african_membership(
      'africa-free@test.adna.org',
      'Africa/Accra'
    )->>'success'
  )::boolean,
  true,
  'African timezone registration activates complimentary membership'
);

select is(
  (
    select is_active
    from public.members
    where id = '33333333-3333-3333-3333-333333333333'::uuid
  ),
  true,
  'complimentary registration sets the member active'
);

select * from finish();

rollback;
