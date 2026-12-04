'use strict'

const CREATE_PROFILE_FUNCTION = `
  CREATE OR REPLACE FUNCTION profiles.handle_new_user()
  RETURNS trigger
  LANGUAGE plpgsql
  SECURITY DEFINER SET search_path = ''
  AS $$
  BEGIN
    INSERT INTO profiles.user_profiles (id, "authId", email)
    VALUES (gen_random_uuid(), new.id, lower(new.email))
    ON CONFLICT DO NOTHING;

    IF (new.raw_app_meta_data ->> 'provider') IS DISTINCT FROM 'email' THEN
      INSERT INTO profiles.early_signups (id, email, "createdAt", "isProvider")
      VALUES (gen_random_uuid(), lower(new.email), now(), TRUE)
      ON CONFLICT DO NOTHING;
    END IF;

    RETURN new;
  END;
  $$;
`

const CREATE_PROFILE_TRIGGER = `
  CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE profiles.handle_new_user();
`

/** @type {import('sequelize-cli').Migration} */
export async function up (queryInterface) {
  await queryInterface.sequelize.query('DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;')
  await queryInterface.sequelize.query('DROP FUNCTION IF EXISTS profiles.handle_new_user();')
}

export async function down (queryInterface) {
  await queryInterface.sequelize.query(CREATE_PROFILE_FUNCTION)
  await queryInterface.sequelize.query(CREATE_PROFILE_TRIGGER)
}
